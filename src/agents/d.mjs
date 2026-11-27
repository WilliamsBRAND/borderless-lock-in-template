import { context, previewDrafts, realSendAllowed, todayWAT } from './common.mjs';
import { readRows } from '../sheets.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const rows = await readRows(ctx.google.sheets, ctx.sheetId, "'Agent D'!A4:O");
const eligible = rows.filter((row) => String(row[12] ?? '') !== 'STOPPED' && row[2]);

if (!realSendAllowed(ctx)) {
  console.log('Agent D manual run: drafts only. Enable approval before sending.');
}

for (const row of eligible.slice(0, 30)) {
  const subject = `A quick idea for ${row[0] ?? 'your team'}`;
  const body = `Hello ${String(row[10] ?? 'there').split(' ')[0] || 'there'},\n\nI found a practical workflow angle for ${row[0] ?? 'your team'}. May I share it?\n\nRegards,\n${ctx.profile.name}`;

  if (ctx.dryRun || !realSendAllowed(ctx)) {
    console.log(`Draft to ${row[2]}: ${subject}`);
  } else {
    console.log(`Manual send required for ${row[2]}. Open Gmail to send: ${subject}`);
  }
}

console.log(`Agent D prepared ${eligible.length} drafts on ${todayWAT()}.`);
await previewDrafts(ctx.sheetId);
