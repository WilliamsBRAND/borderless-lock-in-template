import {
  context,
  previewDrafts,
  checkNigeriaEligibility,
  dedupeByUrl,
  searchSources,
  todayWAT
} from './common.mjs';
import { readHeaders } from '../tracker.mjs';
import { ensureRow, getValue, setValue, appendNote } from '../headers.mjs';
import { readRows, appendRows } from '../sheets.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const title = 'Agent A';
const range = `'${title}'!A4:R`;
const liveHeaders = await readHeaders(ctx.google.sheets, ctx.sheetId, title);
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
  let row = ensureRow([], title);
  row = setValue(row, title, 'Company Name', item.company, liveHeaders);
  row = setValue(row, title, 'Role', item.role, liveHeaders);
  row = setValue(row, title, 'Hiring Link', item.url, liveHeaders);
  row = setValue(row, title, 'Eligibility / Requirements', eligibility.evidence, liveHeaders);
  row = setValue(row, title, 'Date Found', today, liveHeaders);
  row = setValue(row, title, 'Nigeria Eligible?', eligibility.answer, liveHeaders);
  row = setValue(row, title, 'Location / Remote', item.location, liveHeaders);
  row = appendNote(row, title, `Found by Agent A on ${today}. Confirm eligibility and fit before applying.`, liveHeaders);
  rows.push(row);
}

if (ctx.dryRun) {
  console.log(`Agent A dry run: ${rows.length} rows would be written.`);
} else {
  const written = await appendRows(ctx.google.sheets, ctx.sheetId, range, rows);
  console.log(`Agent A wrote ${written} rows.`);
}

console.log(`Jobs and client leads found: ${rows.length}.`);
console.log(`Rows needing manual confirmation: ${rows.filter((row) => getValue(row, title, 'Nigeria Eligible?', liveHeaders) === 'Unclear').length}.`);
await previewDrafts(ctx.sheetId);
