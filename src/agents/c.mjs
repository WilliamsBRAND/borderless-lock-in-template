import {
  context,
  previewDrafts,
  checkReplyGate,
  requireApproval,
  todayWAT,
  addCalendarDays,
  renderTemplate
} from './common.mjs';
import { readRows, updateRows } from '../sheets.mjs';
import { sendMail } from '../gmail.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const range = "'Agent C'!A4:O";
const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
const today = todayWAT();
await checkReplyGate(ctx.google.sheets, ctx.sheetId);
requireApproval(ctx);

let sentCount = 0;
for (const row of rows.slice(0, 30)) {
  if (String(row[12] ?? '') === 'STOPPED' || !row[2] || String(row[4] ?? '') !== 'Approved') {
    continue;
  }

  const subject = `A practical idea for ${row[0] ?? 'your team'}`;
  const body = renderTemplate(
    'Hello {{first}},\n\nI put together a short AI workflow idea for {{company}}. Would it be useful if I sent it over?\n\nRegards,\n{{name}}',
    {
      first: String(row[10] ?? 'there').split(' ')[0] || 'there',
      company: row[0] ?? 'your team',
      name: ctx.profile.name
    }
  );

  if (ctx.dryRun) {
    console.log(`Preview to ${row[2]}: ${subject}`);
    continue;
  }

  const sent = await sendMail(ctx.google.gmail, row[2], subject, body, row[3]);
  row[3] = sent.threadId ?? sent.id;
  row[5] = today;
  row[6] = 'pitch';
  row[7] = addCalendarDays(today, 3);
  row[12] = 'QUEUED';
  row[14] = `Pitch sent on ${today}`;
  sentCount += 1;
}

if (!ctx.dryRun && sentCount > 0) {
  await updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
}
console.log(`Agent C: ${sentCount} emails ${ctx.dryRun ? 'previewed' : 'sent'}.`);
await previewDrafts(ctx.sheetId);
