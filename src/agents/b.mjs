import {
  context,
  previewDrafts,
  realSendAllowed,
  requireApproval,
  todayWAT,
  renderTemplate,
  unresolvedPlaceholders
} from './common.mjs';
import { templateSet } from '../templates.mjs';
import { buildTemplateValues } from '../template-values.mjs';
import { checkReplyGate } from '../replies.mjs';
import { readHeaders } from '../tracker.mjs';
import { ensureRow, getValue, setValue, appendNote } from '../headers.mjs';
import { readRows, updateRows } from '../sheets.mjs';
import { addCalendarDays, hasSentReport, listApplicationConfirmations, sendMail, threadIdFromNotes } from '../gmail.mjs';

const title = 'Agents B';
const range = `'${title}'!A4:AI`;
const reportSubjectPrefix = 'Borderless Lock-In | Decision-makers needed';

function weekdayWAT() {
  return new Date().toLocaleDateString('en-US', { timeZone: 'Africa/Lagos', weekday: 'long' });
}

function isStopped(row, liveHeaders) {
  const notes = String(getValue(row, title, 'Notes', liveHeaders) ?? '').toLowerCase();
  const response = String(getValue(row, title, 'Overall Response', liveHeaders) ?? '').trim();
  return notes.includes('stopped') || Boolean(response);
}

function initialContact(row, liveHeaders) {
  for (const index of [1, 2, 3]) {
    const name = String(getValue(row, title, `Decision Maker ${index} Name`, liveHeaders) ?? '').trim();
    const email = String(getValue(row, title, `Decision Maker ${index} Email`, liveHeaders) ?? '').trim();
    const sent = String(getValue(row, title, `Email ${index} — Date Sent`, liveHeaders) ?? '').trim();
    if (name && email && !sent) {
      return index;
    }
  }
  return 0;
}

function archiveCompletedContact(row, liveHeaders, today) {
  const stage = String(getValue(row, title, 'Email Stage', liveHeaders) ?? '').toLowerCase();
  if (!stage.includes('contact')) {
    return row;
  }
  const contact = Number(stage.match(/contact\s*(\d)/)?.[1] ?? 0);
  if (!contact) {
    return row;
  }
  const dates = [1, 2, 3].map((number) => String(getValue(row, title, `Email ${number} — Date Sent`, liveHeaders) ?? '').trim());
  if (dates.some((date) => !date)) {
    return row;
  }
  const due = dates[2] <= addCalendarDays(today, -2);
  if (!due) {
    return row;
  }
  if (isStopped(row, liveHeaders)) {
    return row;
  }

  let next = row;
  if (contact === 1) {
    next = setValue(next, title, 'Contact 1 · Archived Email 1 Date', dates[0], liveHeaders);
    next = setValue(next, title, 'Contact 1 · Archived Email 2 Date', dates[1], liveHeaders);
    next = setValue(next, title, 'Contact 1 · Archived Email 3 Date', dates[2], liveHeaders);
  }
  if (contact === 2) {
    next = setValue(next, title, 'Contact 2 · Archived Email 1 Date', dates[0], liveHeaders);
    next = setValue(next, title, 'Contact 2 · Archived Email 2 Date', dates[1], liveHeaders);
    next = setValue(next, title, 'Contact 2 · Archived Email 3 Date', dates[2], liveHeaders);
  }
  for (const number of [1, 2, 3]) {
    next = setValue(next, title, `Email ${number} — Date Sent`, '', liveHeaders);
    next = setValue(next, title, `Email ${number} — Status`, '', liveHeaders);
  }
  next = setValue(next, title, 'Email Stage', `Contact ${contact + 1} Ready`, liveHeaders);
  next = setValue(next, title, 'Next Follow-up Date', '', liveHeaders);
  return appendNote(next, title, `Archived contact ${contact} after three emails and no reply on ${today}.`, liveHeaders);
}

function holdRow(row, liveHeaders, reason) {
  return appendNote(row, title, `Held: ${reason}.`, liveHeaders);
}

async function fridayReport(ctx) {
  const today = todayWAT();
  const aHeaders = await readHeaders(ctx.google.sheets, ctx.sheetId, 'Agent A');
  const aRows = await readRows(ctx.google.sheets, ctx.sheetId, "'Agent A'!A4:R");
  const applied = aRows.filter((row) => {
    const status = String(getValue(row, 'Agent A', 'Application Status', aHeaders) ?? '').toLowerCase();
    const date = String(getValue(row, 'Agent A', 'Date Applied', aHeaders) ?? '');
    return status.includes('applied') || (date && date >= addCalendarDays(today, -7));
  });
  const confirmations = await listApplicationConfirmations(ctx.google.gmail);
  const lines = [
    `Borderless Lock-In decision-maker report for ${today}`,
    '',
    `Applications logged in the last 7 days: ${applied.length}`,
    ...applied.map((row) => `- ${getValue(row, 'Agent A', 'Company Name', aHeaders) || 'Company not logged'} — ${getValue(row, 'Agent A', 'Role', aHeaders) || 'Role not logged'} — ${getValue(row, 'Agent A', 'Date Applied', aHeaders) || 'Date not logged'} — ${getValue(row, 'Agent A', 'Hiring Link', aHeaders) || 'Link not logged'}`),
    '',
    `Application confirmation emails found: ${confirmations.length}`,
    ...confirmations.map((item) => `- ${item.company || 'Company not identified'} — ${item.date || 'Date not parsed'} — ${item.subject || 'No subject'}`),
    '',
    'Next step: add the decision makers for these companies to the live queue in Agents B, then approve contactQueueApproved in config/approval.json.'
  ];
  const report = lines.join('\n');

  if (ctx.dryRun) {
    console.log(report);
    return;
  }

  if (await hasSentReport(ctx.google.gmail, reportSubjectPrefix)) {
    console.log('Friday report already sent this week. No duplicate sent.');
    return;
  }

  const sent = await sendMail(ctx.google.gmail, ctx.profile.email, `${reportSubjectPrefix} | ${today}`, report);
  console.log(`Friday report sent. Message ${sent.id ?? sent.threadId ?? 'sent'}.`);
}

async function sendQueuedEmail(ctx, rows, liveHeaders, mode) {
  const today = todayWAT();
  const day = weekdayWAT();
  let sentCount = 0;

  for (let index = 0; index < rows.length; index += 1) {
    let row = archiveCompletedContact(rows[index], liveHeaders, today);
    if (isStopped(row, liveHeaders)) {
      rows[index] = row;
      continue;
    }

    const isFirst = mode === 'first_email' || mode === 'backup';
    const emailNumber = isFirst ? initialContact(row, liveHeaders) : day === 'Monday' ? 2 : 3;

    if (!emailNumber) {
      row = holdRow(row, liveHeaders, 'no approved contact with a missing email');
      rows[index] = row;
      continue;
    }

    const dateHeader = `Email ${emailNumber} — Date Sent`;
    const statusHeader = `Email ${emailNumber} — Status`;

    if (isFirst && String(getValue(row, title, dateHeader, liveHeaders) ?? '').trim()) {
      continue;
    }
    if (!isFirst) {
      if (!String(getValue(row, title, 'Email 1 — Date Sent', liveHeaders) ?? '').trim()) {
        row = holdRow(row, liveHeaders, 'no first email thread found');
        rows[index] = row;
        continue;
      }
      if (emailNumber === 3 && !String(getValue(row, title, 'Email 2 — Date Sent', liveHeaders) ?? '').trim()) {
        continue;
      }
      if (String(getValue(row, title, dateHeader, liveHeaders) ?? '').trim()) {
        continue;
      }
      const nextDue = String(getValue(row, title, 'Next Follow-up Date', liveHeaders) ?? '').trim();
      if (nextDue && nextDue > today) {
        continue;
      }
    }

    const contactName = String(getValue(row, title, `Decision Maker ${emailNumber} Name`, liveHeaders) ?? '').trim();
    const contactEmail = String(getValue(row, title, `Decision Maker ${emailNumber} Email`, liveHeaders) ?? '').trim();
    if (!contactEmail.includes('@')) {
      row = holdRow(row, liveHeaders, `missing valid email for decision maker ${emailNumber}`);
      rows[index] = row;
      continue;
    }

    const kind = String(getValue(row, title, 'Notes', liveHeaders) ?? '').toLowerCase().includes('client') ? 'client' : 'job';
    const template = templateSet(kind)[`email${emailNumber}`];
    const values = buildTemplateValues(ctx, row, title, liveHeaders, emailNumber);
    values['First Name'] = contactName.split(/\s+/)[0] ?? values['First Name'];
    const subject = renderTemplate(template.subject, values);
    const body = renderTemplate(template.body, values);
    const placeholders = [...unresolvedPlaceholders(subject), ...unresolvedPlaceholders(body)];
    if (placeholders.length > 0) {
      row = holdRow(row, liveHeaders, `missing template fields ${[...new Set(placeholders)].join(', ')}`);
      rows[index] = row;
      continue;
    }

    const notes = String(getValue(row, title, 'Notes', liveHeaders) ?? '');
    const threadId = threadIdFromNotes(notes);
    if (!isFirst && !threadId) {
      row = holdRow(row, liveHeaders, 'no Gmail thread reference in Notes');
      rows[index] = row;
      continue;
    }

    if (ctx.dryRun) {
      console.log(`DRY RUN ${emailNumber} to ${contactEmail}: ${subject}`);
      rows[index] = row;
      continue;
    }

    const sent = await sendMail(ctx.google.gmail, contactEmail, subject, body, threadId || undefined);
    const sentThreadId = sent.threadId ?? threadId;
    row = setValue(row, title, dateHeader, today, liveHeaders);
    row = setValue(row, title, statusHeader, 'Sent', liveHeaders);
    row = setValue(row, title, 'Email Stage', `Email ${emailNumber} Sent`, liveHeaders);
    row = setValue(row, title, 'Next Follow-up Date', emailNumber === 3 ? '' : addCalendarDays(today, emailNumber === 1 ? 3 : 2), liveHeaders);
    row = appendNote(row, title, `Email ${emailNumber} sent ${today} to ${contactName} <${contactEmail}>. Subject: ${subject}. Thread: ${sentThreadId}.`, liveHeaders);
    rows[index] = row;
    sentCount += 1;
  }

  const updated = await updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
  console.log(`${mode} complete. ${sentCount} emails sent. ${updated} rows updated.`);
}

async function run() {
  const ctx = await context();
  if (!ctx.sheetId) {
    throw new Error('GOOGLE_SHEET_ID is missing.');
  }

  const mode = process.env.RUN_MODE ?? 'friday_report';

  if (mode === 'friday_report') {
    await fridayReport(ctx);
    return;
  }

  if (!realSendAllowed(ctx)) {
    console.log('Outreach held: approve templates, contact queue and real outreach in config/approval.json first.');
    return;
  }
  requireApproval(ctx);
  await checkReplyGate(ctx.google.sheets, ctx.sheetId);
  const liveHeaders = await readHeaders(ctx.google.sheets, ctx.sheetId, title);
  const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
  await sendQueuedEmail(ctx, rows, liveHeaders, mode);
  await previewDrafts(ctx.sheetId);
}

try {
  await run();
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
