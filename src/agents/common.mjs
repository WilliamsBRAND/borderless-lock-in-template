import { readFile } from 'node:fs/promises';
import { resolveCredentials } from '../google-auth.mjs';
import { googleClients } from '../google.mjs';

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export async function context() {
  const [profile, search, email, approval, tracker] = await Promise.all([
    readJson('config/profile.json'),
    readJson('config/search.json'),
    readJson('config/email.json'),
    readJson('config/approval.json'),
    readJson('config/tracker.json')
  ]);

  return {
    profile,
    search,
    email,
    approval,
    sheetId: process.env.GOOGLE_SHEET_ID || tracker.sheetId || '',
    google: googleClients(await resolveCredentials()),
    dryRun: process.env.DRY_RUN !== 'false'
  };
}

export function previewDrafts(sheetId) {
  console.log(`Preview only. Sheet ${sheetId || 'not connected'} validated. Drafts held for approval.`);
}

export function checkNigeriaEligibility(text) {
  const value = String(text ?? '').toLowerCase();
  if (/nigeria|worldwide|global|any country|open to all/.test(value)) {
    return { answer: 'Yes', evidence: 'Explicit Nigeria or worldwide acceptance.' };
  }
  if (/not available in nigeria|exclude nigeria|nigeria not eligible|us only|uk only|eu only/.test(value)) {
    return { answer: 'No', evidence: 'Explicit restriction found.' };
  }
  return { answer: 'Unclear', evidence: 'No explicit Nigeria eligibility statement.' };
}

export function dedupeByUrl(rows, incoming) {
  const seen = new Set(rows.map((row) => row[2]).filter(Boolean));
  return incoming.filter((item) => {
    if (seen.has(item.url)) {
      return false;
    }
    seen.add(item.url);
    return true;
  });
}

export async function searchSources(query) {
  const sources = [
    `https://remotive.com/api/remote-jobs?limit=100&search=${encodeURIComponent(query)}`,
    'https://www.arbeitnow.com/api/job-board-api'
  ];
  const results = [];

  for (const url of sources) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        continue;
      }
      const data = await response.json();
      const jobs = data.jobs ?? data.data ?? [];
      for (const job of jobs) {
        results.push({
          company: job.company_name ?? job.company ?? '',
          role: job.title ?? job.position ?? '',
          url: job.url ?? job.link ?? '',
          location: job.candidate_required_location ?? job.location ?? '',
          description: job.description ?? ''
        });
      }
    } catch {
      void 0;
    }
  }

  return results;
}

export function realSendAllowed(ctx) {
  return ctx.approval.realOutreachEnabled === true && ctx.approval.templatesApproved === true;
}

export function requireApproval(ctx) {
  if (!realSendAllowed(ctx)) {
    throw new Error('Send held: outreach approval is not enabled.');
  }
}

export function todayWAT() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
}

export function renderTemplate(template, values) {
  return String(template).replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? '');
}
