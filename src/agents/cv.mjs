import { mkdir, writeFile } from 'node:fs/promises';
import { context, previewDrafts, todayWAT, loadFramework } from './common.mjs';
import { readHeaders } from '../tracker.mjs';
import { getValue, appendNote } from '../headers.mjs';
import { readRows, updateRows } from '../sheets.mjs';

const title = 'Agent A';
const range = `'${title}'!A4:R`;

function slug(value) {
  return String(value ?? '').replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/^-|-$/g, '') || 'company';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function run() {
  const ctx = await context();
  if (!ctx.sheetId) {
    throw new Error('GOOGLE_SHEET_ID is missing.');
  }

  const liveHeaders = await readHeaders(ctx.google.sheets, ctx.sheetId, title);
  const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
  const targets = rows.filter((row) => {
    const eligible = getValue(row, title, 'Nigeria Eligible?', liveHeaders);
    return String(eligible) !== 'No';
  }).slice(0, 25);
  const framework = await loadFramework('job');
  await mkdir('state/cv', { recursive: true });

  let written = 0;
  for (let row of targets) {
    const rawCompany = String(getValue(row, title, 'Company Name', liveHeaders) ?? '');
    const company = escapeHtml(rawCompany);
    const role = escapeHtml(getValue(row, title, 'Role', liveHeaders));
    const achievements = ctx.profile.achievements.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    const skills = [...ctx.profile.skills, ...ctx.search.services].filter(Boolean).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    const body = `<!doctype html><html><head><meta charset="utf-8"><title>${company} CV</title></head><body style="font-family:Arial,sans-serif;margin:40px;color:#111"><h1>${escapeHtml(ctx.profile.name)}</h1><p>${escapeHtml(role)} | ${escapeHtml(ctx.profile.professionalField)} | ${escapeHtml(ctx.profile.yearsExperience)} years</p><p>${escapeHtml(ctx.profile.linkedin)} | ${escapeHtml(ctx.profile.portfolioLink)} | ${escapeHtml(ctx.profile.website)}</p><h2>Verified achievements</h2><ul>${achievements}</ul><h2>Skills</h2><ul>${skills}</ul><p>Source CV: ${escapeHtml(ctx.profile.cvLink || 'not provided')}</p></body></html>`;
    const path = `state/cv/${slug(rawCompany)}-cv.html`;
    await writeFile(path, body);
    row.push(...Array(Math.max(0, liveHeaders.length - row.length)).fill(''));
    row = appendNote(row, title, `Tailored CV: ${path}. Prepared ${todayWAT()} using ${framework.split('\n')[0] || 'the CV framework'}.`, liveHeaders);
    written += 1;
  }

  if (written > 0 && ctx.dryRun === false) {
    await updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
  }
  console.log(`CV builder wrote ${written} tailored CV drafts in state/cv. Attach only after human review.`);
  await previewDrafts(ctx.sheetId);
}

try {
  await run();
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
