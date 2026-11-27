import {
  context,
  previewDrafts,
  checkReplyGate,
  requireApproval,
  todayWAT,
  addCalendarDays,
  isDue,
  renderTemplate
} from './common.mjs';
import { readRows, updateRows } from '../sheets.mjs';
import { sendMail } from '../gmail.mjs';

const ctx = await context();
if (!ctx.sheetId) {
  throw new Error('GOOGLE_SHEET_ID is missing.');
}

const tab = 'Agents B';
const range = `'${tab}'!A4:O`;
const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
const mode = process.env.RUN_MODE ?? 'friday_report';
const today = todayWAT();

function writeBack() {
  return updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
}

function bodyFor(row, stage) {
  const template = stage === 'follow_up'
    ? 'Hello {{first}},\n\nI am following up on my note about {{role}} at {{company}}. If the timing is not right, I will close the loop.\n\nRegards,\n{{name}}'
    : 'Hello {{first}},\n\nI noticed {{company}} is hiring for {{role}}. I work on practical AI and GTM systems and would love to share one relevant idea.\n\nRegards,\n{{name}}';
  return renderTemplate(template, {
    first: String(row[10] ?? 'there').split(' ')[0] || 'there',
    role: row[1] ?? 'the role',
    company: row[0] ?? 'your team',
    name: ctx.profile.name
  });
}

if (mode === 'friday_report') {
  const lines = rows.slice(0, 25).map((row) => `${row[0] ?? 'Unknown'} | ${row[4] ?? 'No status'} | ${row[14] ?? ''}`);
  const body = `Borderless Lock-In weekly report\n\n${lines.length ? lines.join('\n') : 'No rows tracked yet.'}\n\nNo emails were sent by the report run.`;
  if (ctx.dryRun) {
    console.log('Agent B report preview:\n' + body);
  } else {
    const sent = await sendMail(
      ctx.google.gmail,
      ctx.profile.email,
      'Borderless Lock-In weekly report',
      body,
      undefined,
      'sodunketomide@gmail.com'
    );
    console.log(`Agent B report sent. Message ID: ${sent.id}`);
  }
} else {
  await checkReplyGate(ctx.google.sheets, ctx.sheetId);
  requireApproval(ctx);
  let sentCount = 0;

  for (const row of rows.slice(0, 50)) {
    if (String(row[12] ?? '') === 'STOPPED' || !row[2]) {
      continue;
    }

    const firstEmail = mode === 'first_email' && String(row[4] ?? '') === 'Approved' && !row[5];
    const backup = mode === 'backup' && String(row[4] ?? '') === 'Queued' && !row[5];
    const followUp = mode === 'follow_up' && Boolean(row[5]) && isDue(String(row[5]), today, 3) && !/follow-up sent/i.test(String(row[14] ?? ''));

    if (!firstEmail && !backup && !followUp) {
      continue;
    }

    const stage = followUp ? 'follow_up' : 'first_email';
    const subject = followUp
      ? `Following up: ${row[1] ?? 'opportunity'} at ${row[0] ?? 'your team'}`
      : `${row[1] ?? 'Opportunity'} at ${row[0] ?? 'your team'}`;

    if (ctx.dryRun) {
      console.log(`Preview to ${row[2]}: ${subject}`);
      continue;
    }

    const sent = await sendMail(ctx.google.gmail, row[2], subject, bodyFor(row, stage), row[3]);
    row[3] = sent.threadId ?? sent.id;
    row[5] = today;
    row[6] = stage;
    row[7] = addCalendarDays(today, 3);
    row[12] = 'QUEUED';
    row[14] = `${stage} sent on ${today}`;
    sentCount += 1;
  }

  if (!ctx.dryRun && sentCount > 0) {
    await writeBack();
  }
  console.log(`Agent B ${mode}: ${sentCount} emails ${ctx.dryRun ? 'previewed' : 'sent'}.`);
}

await previewDrafts(ctx.sheetId);
