import { mkdir, writeFile } from 'node:fs/promises';
import { context, previewDrafts, todayWAT } from './common.mjs';
import { readRows, updateRows } from '../sheets.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const range = "'Agent A'!A4:O";
const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
const targets = rows.filter((row) => row[1] && row[8] !== 'No').slice(0, 25);
await mkdir('state/cv', { recursive: true });

let written = 0;
for (const row of targets) {
  const company = String(row[1]).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const path = `state/cv/${company || 'company'}-cv.md`;
  const body = [
    `# Tailored CV outline for ${row[1] ?? 'Company'}`,
    '',
    `Role: ${row[0] ?? 'Not specified'}`,
    `Location: ${row[10] ?? 'Not specified'}`,
    `Date: ${todayWAT()}`,
    '',
    'Use only verified details from the student profile.',
    `Profile: ${ctx.profile.linkedin || 'not provided'}`,
    `Portfolio: ${ctx.profile.portfolioLink || 'not provided'}`,
    `CV source: ${ctx.profile.cvLink || 'not provided'}`
  ].join('\n');
  await writeFile(path, body);
  row[14] = `${row[14] ?? ''} CV outline: ${path}`.trim();
  written += 1;
}

if (written > 0 && ctx.dryRun === false) {
  await updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
}
console.log(`CV builder wrote ${written} local outlines. No CV was attached to email.`);
await previewDrafts(ctx.sheetId);
