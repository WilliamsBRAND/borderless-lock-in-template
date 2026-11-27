import { pathToFileURL } from 'node:url';
import { resolveCredentials } from './google-auth.mjs';
import { googleClients } from './google.mjs';
import { getStateValue, setStateValue } from './tracker.mjs';
import { readRows, updateRows } from './sheets.mjs';
import { stopCompany } from './gmail.mjs';

const reportTabs = ['Agents B', 'Agent C', 'Agent D'];

export function replyQuery() {
  return 'in:anywhere newer_than:2d';
}

export function headerValue(headers, name) {
  const found = (headers ?? []).find((header) => String(header.name).toLowerCase() === name.toLowerCase());
  return found?.value ?? '';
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
      metadataHeaders: ['Subject', 'From']
    });
    const subject = headerValue(full.data.payload?.headers, 'Subject');
    details.push({
      id: message.id,
      subject,
      from: headerValue(full.data.payload?.headers, 'From'),
      company: extractCompany(subject)
    });
  }

  return details;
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
  const configDir = await import('node:fs/promises');
  const readJson = async (path) => JSON.parse(await configDir.readFile(path, 'utf8'));
  const tracker = await readJson('config/tracker.json');
  const sheetId = process.env.GOOGLE_SHEET_ID || tracker.sheetId;
  if (!sheetId) {
    throw new Error('GOOGLE_SHEET_ID is missing.');
  }

  const google = googleClients(await resolveCredentials());
  const replies = await listReplies(google.gmail);
  let stopped = 0;

  for (const tab of reportTabs) {
    const range = `'${tab}'!A4:O`;
    const rows = await readRows(google.sheets, sheetId, range);
    let changed = false;
    for (const reply of replies) {
      const before = JSON.stringify(rows);
      const updated = recordReply(rows, reply.company);
      if (JSON.stringify(updated) !== before) {
        changed = true;
        stopped += 1;
        rows.splice(0, rows.length, ...updated);
      }
    }
    if (changed && rows.length > 0) {
      await updateRows(google.sheets, sheetId, range, rows);
    }
  }

  await setStateValue(google.sheets, sheetId, 'last_reply_check_ok', 'true');
  console.log(`Reply check complete. ${replies.length} replies seen. ${stopped} sequence rows stopped.`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  await run();
}
