export async function readRows(sheets, spreadsheetId, range) {
  const response = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  return response.data.values ?? [];
}

export async function appendRows(sheets, spreadsheetId, range, rows) {
  if (rows.length === 0) {
    return 0;
  }
  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows }
  });
  return response.data.updates.updatedRows;
}

export async function updateRows(sheets, spreadsheetId, range, rows) {
  if (rows.length === 0) {
    return 0;
  }
  const response = await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows }
  });
  return response.data.updatedRows;
}

export async function updateCell(sheets, spreadsheetId, range, value) {
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[value]] }
  });
}
