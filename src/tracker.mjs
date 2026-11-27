import { HEADERS, STATE_HEADERS, missingHeaders } from './headers.mjs';

const TEMPLATE_ID = '1zCtTthaCI5VMwKfwucxNLiIqJfosW8-rFY-_XRd8tsI';
const TAB_TITLES = {
  'Agent A': 'BORDERLESS LOCK-IN | JOB APPLICATION TRACKER',
  'Agents B': 'BORDERLESS LOCK-IN | AGENT B — JOB / CLIENT SEARCH AGENT',
  'Agent C': 'BORDERLESS LOCK-IN | AGENT C — AUTOMATED EMAIL SENDING AGENT',
  'Agent D': 'BORDERLESS LOCK-IN | AGENT D — AD HOC EMAIL OUTREACH AGENT',
  'LinkedIn DM': 'BORDERLESS LOCK-IN | LINKEDIN DM TRACKER'
};

export async function copyTracker(drive, name) {
  const response = await drive.files.copy({
    fileId: TEMPLATE_ID,
    requestBody: { name: `Borderless Lock-In - ${name}` },
    fields: 'id'
  });
  return response.data.id;
}

async function readRow(sheets, spreadsheetId, range) {
  const response = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  return response.data.values?.[0] ?? [];
}

async function writeRow(sheets, spreadsheetId, range, values) {
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [values] }
  });
}

export async function readHeaders(sheets, spreadsheetId, title) {
  return readRow(sheets, spreadsheetId, `'${title}'!A3:ZZ3`);
}

export async function setStateValue(sheets, spreadsheetId, key, value) {
  const rows = await readRows(sheets, spreadsheetId, 'State!A:B');
  const index = rows.findIndex((row) => row[0] === key);

  if (index >= 0) {
    await writeRow(sheets, spreadsheetId, `State!B${index + 1}`, [String(value)]);
    return;
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'State!A:B',
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [[key, String(value)]] }
  });
}

export async function getStateValue(sheets, spreadsheetId, key) {
  const rows = await readRows(sheets, spreadsheetId, 'State!A:B');
  const found = rows.find((row) => row[0] === key);
  return found?.[1] ?? null;
}

async function readRows(sheets, spreadsheetId, range) {
  const response = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  return response.data.values ?? [];
}

export async function ensureStructure(sheets, spreadsheetId) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const titles = (meta.data.sheets ?? []).map((sheet) => sheet.properties.title);
  const required = ['Tracker', ...Object.keys(HEADERS), 'State'];
  const missing = required.filter((title) => !titles.includes(title));

  if (missing.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: missing.map((title) => ({ addSheet: { properties: { title } } }))
      }
    });
  }

  await writeRow(sheets, spreadsheetId, 'State!A1', STATE_HEADERS);
  for (const [title, values] of Object.entries(HEADERS)) {
    const live = await readHeaders(sheets, spreadsheetId, title);
    if (live.length === 0) {
      await writeRow(sheets, spreadsheetId, `'${title}'!A1`, [TAB_TITLES[title]]);
      await writeRow(sheets, spreadsheetId, `'${title}'!A3`, values);
    }
  }
  await setStateValue(sheets, spreadsheetId, 'last_reply_check_ok', 'true');
}

export async function verifyTracker(sheets, spreadsheetId) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const titles = (meta.data.sheets ?? []).map((sheet) => sheet.properties.title);
  const expected = ['Tracker', ...Object.keys(HEADERS), 'State'];

  for (const tab of expected) {
    if (!titles.includes(tab)) {
      throw new Error(`Missing tracker tab: ${tab}`);
    }
  }

  const problems = [];
  for (const [title, values] of Object.entries(HEADERS)) {
    const live = await readHeaders(sheets, spreadsheetId, title);
    const missing = missingHeaders(title, live);
    if (missing.length > 0) {
      problems.push(`${title}: ${missing.join(', ')}`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Tracker headers do not match the template. ${problems.join(' | ')}`);
  }

  const state = await getStateValue(sheets, spreadsheetId, 'last_reply_check_ok');
  if (state === null) {
    throw new Error('State tab is missing last_reply_check_ok.');
  }
}
