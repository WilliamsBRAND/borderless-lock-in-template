const TEMPLATE_ID = '1zCtTthaCI5VMwKfwucxNLiIqJfosW8-rFY-_XRd8tsI';

const headers = {
  'Agent A': [
    'Role', 'Company', 'Job posting URL', 'Company website', 'Why it fits',
    'Date found', 'Source', 'Application status', 'Nigeria eligible',
    'Date applied', 'Location', 'Job type', 'Contact person', 'Contact email', 'Notes'
  ],
  'Agents B': [
    'Company', 'Role', 'Contact email', 'Thread ID', 'Status', 'Date sent',
    'Stage', 'Next due', 'Source', 'Location', 'Contact person', 'Link',
    'Sequence state', 'Reply status', 'Notes'
  ],
  'Agent C': [
    'Company', 'Role', 'Contact email', 'Thread ID', 'Status', 'Date sent',
    'Stage', 'Next due', 'Source', 'Location', 'Contact person', 'Link',
    'Sequence state', 'Reply status', 'Notes'
  ],
  'Agent D': [
    'Company', 'Role', 'Contact email', 'Thread ID', 'Status', 'Date sent',
    'Stage', 'Next due', 'Source', 'Location', 'Contact person', 'Link',
    'Sequence state', 'Reply status', 'Notes'
  ],
  'LinkedIn DM': [
    'Name', 'Company', 'Role', 'Profile URL', 'Anchor point', 'Draft DM',
    'Status', 'Date sent', 'Reply status', 'Notes'
  ]
};

export async function copyTracker(drive, name) {
  const response = await drive.files.copy({
    fileId: TEMPLATE_ID,
    requestBody: { name: `Borderless Lock-In - ${name}` },
    fields: 'id'
  });
  return response.data.id;
}

async function writeHeader(sheets, spreadsheetId, title, row, values) {
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${title}'!${row}:${row}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [values] }
  });
}

export async function setStateValue(sheets, spreadsheetId, key, value) {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'State!A:B'
  });
  const rows = response.data.values ?? [];
  const index = rows.findIndex((row) => row[0] === key);

  if (index >= 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `State!B${index + 1}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [[String(value)]] }
    });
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
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'State!A:B'
  });
  const rows = response.data.values ?? [];
  const found = rows.find((row) => row[0] === key);
  return found?.[1] ?? null;
}

export async function ensureStructure(sheets, spreadsheetId) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const titles = (meta.data.sheets ?? []).map((sheet) => sheet.properties.title);
  const required = [...Object.keys(headers), 'State'];
  const missing = required.filter((title) => !titles.includes(title));

  if (missing.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: missing.map((title) => ({ addSheet: { properties: { title } } }))
      }
    });
  }

  await writeHeader(sheets, spreadsheetId, 'State', 'A1', ['key', 'value']);
  for (const [title, values] of Object.entries(headers)) {
    await writeHeader(sheets, spreadsheetId, title, 'A3', values);
  }
  await setStateValue(sheets, spreadsheetId, 'last_reply_check_ok', 'true');
}

export async function verifyTracker(sheets, spreadsheetId) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const titles = (meta.data.sheets ?? []).map((sheet) => sheet.properties.title);
  const expected = [...Object.keys(headers), 'State'];

  for (const tab of expected) {
    if (!titles.includes(tab)) {
      throw new Error(`Missing tracker tab: ${tab}`);
    }
  }

  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: "'Agent A'!A3:O3"
  });
  if ((headerResponse.data.values?.[0] ?? []).length < 15) {
    throw new Error('Agent A headers are missing or moved.');
  }

  const state = await getStateValue(sheets, spreadsheetId, 'last_reply_check_ok');
  if (state === null) {
    throw new Error('State tab is missing last_reply_check_ok.');
  }
}
