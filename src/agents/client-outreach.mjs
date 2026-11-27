import {
  context,
  previewDrafts,
  realSendAllowed,
  requireApproval,
  todayWAT,
  searchSources,
  renderTemplate,
  unresolvedPlaceholders
} from './common.mjs';
import { templateSet } from '../templates.mjs';
import { buildTemplateValues } from '../template-values.mjs';
import { checkReplyGate } from '../replies.mjs';
import { readHeaders } from '../tracker.mjs';
import { ensureRow, getValue, setValue, appendNote } from '../headers.mjs';
import { readRows, appendRows, updateRows } from '../sheets.mjs';
import { addCalendarDays, sendMail, threadIdFromNotes } from '../gmail.mjs';

export async function runClientAgent(title) {
  const ctx = await context();
  if (!ctx.sheetId) {
    throw new Error('GOOGLE_SHEET_ID is missing.');
  }

  const range = `'${title}'!A4:AR`;
  const liveHeaders = await readHeaders(ctx.google.sheets, ctx.sheetId, title);
  const rows = await readRows(ctx.google.sheets, ctx.sheetId, range);
  const today = todayWAT();

  const queries = ctx.search.services.slice(0, 3);
  const found = [];
  for (const query of queries) {
    found.push(...await searchSources(query));
  }
  const known = new Set(rows.map((row) => String(getValue(row, title, 'Company Website', liveHeaders) ?? '').trim()).filter(Boolean));
  const fresh = found.filter((item) => {
    const key = String(item.url ?? '').trim();
    if (!key || known.has(key)) {
      return false;
    }
    known.add(key);
    return true;
  });

  const newRows = fresh.map((item) => {
    let row = ensureRow([], title);
    row = setValue(row, title, 'Company Name', item.company, liveHeaders);
    row = setValue(row, title, 'Company Website', item.url, liveHeaders);
    row = setValue(row, title, 'Industry', queries.find((query) => item.description?.toLowerCase().includes(query.toLowerCase())) ?? '', liveHeaders);
    row = setValue(row, title, 'Services Offered', ctx.search.services.join(', '), liveHeaders);
    row = appendNote(row, title, `Found ${today}. Add a verified decision-maker name and email before outreach.`, liveHeaders);
    return row;
  });

  if (newRows.length > 0 && !ctx.dryRun) {
    await appendRows(ctx.google.sheets, ctx.sheetId, range, newRows);
  }

  if (!realSendAllowed(ctx)) {
    console.log(`Outreach held: approve templates, contact queue and real outreach first. ${newRows.length} leads staged.`);
    await previewDrafts(ctx.sheetId);
    return;
  }

  requireApproval(ctx);
  await checkReplyGate(ctx.google.sheets, ctx.sheetId);
  let sentCount = 0;
  const day = new Date().toLocaleDateString('en-US', { timeZone: 'Africa/Lagos', weekday: 'long' });

  for (let index = 0; index < rows.length; index += 1) {
    let row = rows[index];
    const notes = String(getValue(row, title, 'Notes', liveHeaders) ?? '');
    if (notes.toLowerCase().includes('stopped')) {
      continue;
    }
    const responses = [1, 2, 3].map((contact) => String(getValue(row, title, contactPrefix(contact, 'Response Status'), liveHeaders) ?? '').trim());
    if (responses.some(Boolean)) {
      continue;
    }

    row = archiveCompletedContact(row, title, liveHeaders, today);
    const stage = Number(String(getValue(row, title, 'Notes', liveHeaders) ?? '').match(/Stage:\s*Contact\s*(\d)/i)?.[1] ?? 1);
    const contactNumber = initialContact(row, title, liveHeaders, stage);
    if (!contactNumber) {
      continue;
    }

    const emailNumber = day === 'Monday' ? 2 : day === 'Wednesday' ? 3 : 1;
    const prefix = contactPrefix(contactNumber);
    const dateHeader = `${prefix} Email ${emailNumber} — Date Sent`;
    const statusHeader = `${prefix} Email ${emailNumber} — Status`;

    if (String(getValue(row, title, dateHeader, liveHeaders) ?? '').trim()) {
      continue;
    }
    if (emailNumber > 1) {
      const previousDate = String(getValue(row, title, `${prefix} Email ${emailNumber - 1} — Date Sent`, liveHeaders) ?? '').trim();
      if (!previousDate) {
        continue;
      }
      const nextNote = notes.match(/Next follow-up:\s*(\d{4}-\d{2}-\d{2})/i)?.[1];
      if (nextNote && nextNote > today) {
        continue;
      }
    }

    const contactEmail = String(getValue(row, title, `${prefix} Email`, liveHeaders) ?? '').trim();
    if (!contactEmail.includes('@')) {
      row = holdRow(row, title, liveHeaders, `missing valid email for ${prefix}`);
      rows[index] = row;
      continue;
    }

    const template = templateSet('client')[`email${emailNumber}`];
    const values = buildTemplateValues(ctx, row, title, liveHeaders, contactNumber);
    const subject = renderTemplate(template.subject, values);
    const body = renderTemplate(template.body, values);
    const placeholders = [...unresolvedPlaceholders(subject), ...unresolvedPlaceholders(body)];
    if (placeholders.length > 0) {
      row = holdRow(row, title, liveHeaders, `missing template fields ${[...new Set(placeholders)].join(', ')}`);
      rows[index] = row;
      continue;
    }

    const threadId = threadIdFromNotes(notes);
    if (emailNumber > 1 && !threadId) {
      row = holdRow(row, title, liveHeaders, 'no Gmail thread reference in Notes');
      rows[index] = row;
      continue;
    }

    if (ctx.dryRun) {
      console.log(`DRY RUN ${title} email ${emailNumber} to ${contactEmail}: ${subject}`);
      rows[index] = row;
      continue;
    }

    const sent = await sendMail(ctx.google.gmail, contactEmail, subject, body, threadId || undefined);
    row = setValue(row, title, dateHeader, today, liveHeaders);
    row = setValue(row, title, statusHeader, 'Sent', liveHeaders);
    row = appendNote(row, title, `Email ${emailNumber} sent ${today} to ${contactEmail}. Subject: ${subject}. Thread: ${sent.threadId ?? threadId}.`, liveHeaders);
    if (emailNumber < 3) {
      row = appendNote(row, title, `Next follow-up: ${addCalendarDays(today, 3)}.`, liveHeaders);
    }
    rows[index] = row;
    sentCount += 1;
  }

  if (!ctx.dryRun) {
    const updated = await updateRows(ctx.google.sheets, ctx.sheetId, range, rows);
    console.log(`${title} complete. ${sentCount} emails sent. ${updated} rows updated.`);
  }
  await previewDrafts(ctx.sheetId);
}

function contactPrefix(number, suffix = '') {
  const base = number === 1 ? 'Founder' : number === 2 ? 'Second Contact' : 'Third Contact';
  return suffix ? `${base} ${suffix}` : base;
}

function initialContact(row, title, liveHeaders, start = 1) {
  for (const number of [start, start + 1, start + 2].filter((value) => value <= 3)) {
    const prefix = contactPrefix(number);
    const name = String(getValue(row, title, `${prefix} Name`, liveHeaders) ?? '').trim();
    const email = String(getValue(row, title, `${prefix} Email`, liveHeaders) ?? '').trim();
    const sent = [1, 2, 3].every((emailNumber) => String(getValue(row, title, `${prefix} Email ${emailNumber} — Date Sent`, liveHeaders) ?? '').trim());
    if (name && email && !sent) {
      return number;
    }
  }
  return 0;
}

function archiveCompletedContact(row, title, liveHeaders, today) {
  const notes = String(getValue(row, title, 'Notes', liveHeaders) ?? '');
  const current = Number(notes.match(/Stage:\s*Contact\s*(\d)/i)?.[1] ?? 1);
  const prefix = contactPrefix(current);
  const sent = [1, 2, 3].map((emailNumber) => String(getValue(row, title, `${prefix} Email ${emailNumber} — Date Sent`, liveHeaders) ?? '').trim());
  if (sent.some((date) => !date) || sent[2] > addCalendarDays(today, -3)) {
    return row;
  }
  let next = row;
  for (const emailNumber of [1, 2, 3]) {
    next = setValue(next, title, `${prefix} Email ${emailNumber} — Date Sent`, '', liveHeaders);
    next = setValue(next, title, `${prefix} Email ${emailNumber} — Status`, '', liveHeaders);
  }
  next = appendNote(next, title, `Archived contact ${current} after three emails and no reply on ${today}. Stage: Contact ${current + 1} Ready.`, liveHeaders);
  return next;
}

function holdRow(row, title, liveHeaders, reason) {
  return appendNote(row, title, `Held: ${reason}.`, liveHeaders);
}
