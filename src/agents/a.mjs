import {
  context,
  previewDrafts,
  checkNigeriaEligibility,
  dedupeByUrl,
  searchSources,
  todayWAT
} from './common.mjs';
import { readRows, appendRows } from '../sheets.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const range = "'Agent A'!A4:O";
const existing = await readRows(ctx.google.sheets, ctx.sheetId, range);
const queries = [...ctx.search.roles.slice(0, 3), ...ctx.search.services.slice(0, 2)].filter(Boolean);
const found = [];

for (const query of queries) {
  found.push(...await searchSources(query));
}

const fresh = dedupeByUrl(existing, found);
const today = todayWAT();
const rows = [];

for (const item of fresh) {
  if (!item.url || !item.company || !item.role) {
    continue;
  }
  const eligibility = checkNigeriaEligibility(`${item.description} ${item.location}`);
  rows.push([
    item.role,
    item.company,
    item.url,
    '',
    `Matched your target: ${queries[0] ?? 'profile'}. ${eligibility.evidence}`,
    today,
    'Agent A',
    'New',
    eligibility.answer,
    '',
    item.location,
    '',
    '',
    '',
    `Found by Agent A. Eligibility: ${eligibility.answer}. Verify before applying.`
  ]);
}

if (ctx.dryRun) {
  console.log(`Agent A dry run: ${rows.length} rows would be written.`);
} else {
  const written = await appendRows(ctx.google.sheets, ctx.sheetId, range, rows);
  console.log(`Agent A wrote ${written} rows.`);
}

await previewDrafts(ctx.sheetId);
