import { readFile } from 'node:fs/promises';
import { resolveCredentials } from './google-auth.mjs';
import { googleClients } from './google.mjs';
import { getStateValue, setStateValue, readHeaders } from './tracker.mjs';
import { ensureRow, getValue, setValue, appendNote } from './headers.mjs';
import { readRows, updateRows } from './sheets.mjs';
import { classifyReply, headerValue, isAutoReply, parseGmailDate, stopCompany } from './gmail.mjs';

const reportTabs = ['Agents B', 'Agent C', 'Agent D'];

export function replyQuery() {
  return 'in:anywhere -in:sent newer_than:7d';
}

export function extractCompany(subject) {
  const cleaned = String(subject ?? '')
    .replace(/^re:\s*/i, '')
    .split(/[|–—-]/)[0]
    .trim();
  return cleaned.slice(0, 120);
}

export async function listReplies(gmail) {
  const list = await gmail.users.messages.list({
    userId: 'me',
    q: replyQuery(),
    maxResults: 100
  });
  const messages = list.data.messages ?? [];
  const details = [];

  for (const message of messages) {
    const full = await gmail.users.messages.get({
      userId: 'me',
      id: message.id,
      format: 'metadata',
      metadataHeaders: ['Subject', 'From', 'Date']
    });
    const headers = full.data.payload?.headers ?? [];
    const subject = headerValue(headers, 'Subject');
    details.push({
      id: message.id,
      threadId: full.data.threadId ?? message.id,
      subject,
      from: headerValue(headers, 'From'),
      date: parseGmailDate(headerValue(headers, 'Date')),
      snippet: full.data.snippet ?? '',
      company: extractCompany(subject),
      autoReply: isAutoReply(`${full.data.snippet ?? ''} ${subject}`)
    });
  }

  return details;
}

function companyMatches(row, title, company, liveHeaders) {
  const name = String(getValue(row, title, 'Company Name', liveHeaders) ?? '').trim().toLowerCase();
  return Boolean(name && company && name === String(company).trim().toLowerCase());
}

function activeContactFor(title, row, reply, liveHeaders) {
  if (title === 'Agents B') {
    return null;
  }
  const from = String(reply.from ?? '').toLowerCase();
  const blocks = [
    ['Founder Email', 'Founder Response Status', 'Founder Response Date'],
    ['Second Contact Email', 'Second Contact Response Status', 'Second Contact Response Date'],
    ['Third Contact Email', 'Third Contact Response Status', 'Third Contact Response Date']
  ];
  for (const [emailHeader, statusHeader, dateHeader] of blocks) {
    const email = String(getValue(row, title, emailHeader, liveHeaders) ?? '').toLowerCase();
    if (email && from.includes(email)) {
      return { statusHeader, dateHeader };
    }
  }
  return {
    statusHeader: 'Founder Response Status',
    dateHeader: 'Founder Response Date'
  };
}

export function applyReply(rows, title, reply, liveHeaders) {
  if (reply.autoReply) {
    return false;
  }

  let changed = false;
  const classification = classifyReply(`${reply.subject} ${reply.snippet}`);

  for (let index = 0; index < rows.length; index += 1) {
    const padded = ensureRow(rows[index], title);
    const notes = String(getValue(padded, title, 'Notes', liveHeaders) ?? '');
    const threadMatch = Boolean(reply.threadId && notes.toLowerCase().includes(`thread: ${reply.threadId}`.toLowerCase()));
    if (!companyMatches(padded, title, reply.company, liveHeaders) && !threadMatch) {
      continue;
    }

    let next = setValue(padded, title, 'Overall Response', classification, liveHeaders);
    next = setValue(next, title, 'Response Date', reply.date, liveHeaders);
    const contact = activeContactFor(title, next, reply, liveHeaders);
    if (contact) {
      next = setValue(next, title, contact.statusHeader, classification, liveHeaders);
      next = setValue(next, title, contact.dateHeader, reply.date, liveHeaders);
    }
    next = appendNote(next, title, `${classification} reply on ${reply.date}. Sequence stopped.`, liveHeaders);
    const original = rows[index];
    original.splice(0, original.length, ...next);
    rows[index] = original;
    changed = true;
  }

  return changed;
}

export function recordReply(rows, company) {
  return stopCompany(rows, company);
}

export async function checkReplyGate(sheets, spreadsheetId) {
  const state = await getStateValue(sheets, spreadsheetId, 'last_reply_check_ok');
  if (String(state) !== 'true') {
    throw new Error('Send held: reply check not confirmed.');
  }
}

async function run() {
  const tracker = JSON.parse(await readFile('config/tracker.json', 'utf8'));
  const sheetId = process.env.GOOGLE_SHEET_ID || tracker.sheetId;
  if (!sheetId) {
    throw new Error('GOOGLE_SHEET_ID is missing.');
  }

  const google = googleClients(await resolveCredentials());
  await setStateValue(google.sheets, sheetId, 'last_reply_check_ok', 'false');
  const replies = await listReplies(google.gmail);
  let stopped = 0;

  for (const title of reportTabs) {
    const liveHeaders = await readHeaders(google.sheets, sheetId, title);
    const range = `'${title}'!A4:AZ`;
    const rows = await readRows(google.sheets, sheetId, range);
    let changed = false;

    for (const reply of replies) {
      for (let index = 0; index < rows.length; index += 1) {
        const before = JSON.stringify(rows[index]);
        const updated = ensureRow(rows[index], title);
        if (applyReply([updated], title, reply, liveHeaders)) {
          rows[index] = updated;
          stopped += 1;
        }
        if (JSON.stringify(rows[index]) !== before) {
          changed = true;
        }
      }
    }

    if (changed) {
      await updateRows(google.sheets, sheetId, range, rows);
    }
  }

  await setStateValue(google.sheets, sheetId, 'last_reply_check_ok', 'true');
  console.log(`Reply check complete. ${replies.length} messages seen. ${stopped} sequence rows stopped.`);
}

const isMain = process.argv[1] && import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, '/')}`).href;
if (isMain) {
  try {
    await run();
  } catch (error) {
    console.error(error?.message ?? String(error));
    process.exitCode = 1;
  }
}
