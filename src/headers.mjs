export const HEADERS = {
  'Agent A': [
    'Company Name', 'Role', 'Hiring Link', 'Years of Experience',
    'Eligibility / Requirements', 'Company LinkedIn', 'Agent A', 'Date Found',
    'Nigeria Eligible?', 'Seniority', 'Location / Remote', 'Application Deadline',
    'Application Status', 'Date Applied', 'Notes', 'Interview Date', 'Offer Date',
    'Rejection Date'
  ],
  'Agents B': [
    'Company Name', 'Role', 'Hiring Company Email', 'Headquarters',
    'Decision Maker 1 Name', 'Decision Maker 1 Email', 'Decision Maker 1 LinkedIn',
    'Decision Maker 2 Name', 'Decision Maker 2 Email', 'Decision Maker 2 LinkedIn',
    'Decision Maker 3 Name', 'Decision Maker 3 Email', 'Decision Maker 3 LinkedIn',
    'Email Stage', 'Email 1 — Date Sent', 'Email 1 — Status',
    'Email 2 — Date Sent', 'Email 2 — Status', 'Email 3 — Date Sent',
    'Email 3 — Status', 'Next Follow-up Date', 'Overall Response', 'Notes', '',
    'Applied Company — Live Queue', 'Applied Role — Live Queue',
    'Hiring Link — Live Queue', 'Response Date', 'Interview Booked Date',
    'Contact 1 · Archived Email 1 Date', 'Contact 1 · Archived Email 2 Date',
    'Contact 1 · Archived Email 3 Date', 'Contact 2 · Archived Email 1 Date',
    'Contact 2 · Archived Email 2 Date', 'Contact 2 · Archived Email 3 Date'
  ],
  'Agent C': [
    'Company Name', 'Company Size', 'Year Founded', 'Company Website',
    'Company Domain', 'Industry', 'Services Offered', 'Possible Need',
    'Founder Name', 'Founder Email', 'Founder LinkedIn',
    'Founder Email 1 — Date Sent', 'Founder Email 1 — Status',
    'Founder Email 2 — Date Sent', 'Founder Email 2 — Status',
    'Founder Email 3 — Date Sent', 'Founder Email 3 — Status',
    'Second Contact Name', 'Second Contact Email', 'Second Contact LinkedIn',
    'Second Contact Email 1 — Date Sent', 'Second Contact Email 1 — Status',
    'Second Contact Email 2 — Date Sent', 'Second Contact Email 2 — Status',
    'Second Contact Email 3 — Date Sent', 'Second Contact Email 3 — Status',
    'Third Contact Name', 'Third Contact Email', 'Third Contact LinkedIn',
    'Third Contact Email 1 — Date Sent', 'Third Contact Email 1 — Status',
    'Third Contact Email 2 — Date Sent', 'Third Contact Email 2 — Status',
    'Third Contact Email 3 — Date Sent', 'Third Contact Email 3 — Status',
    'Founder Response Status', 'Founder Response Date', 'Founder Meeting Date',
    'Second Contact Response Status', 'Second Contact Response Date',
    'Second Contact Meeting Date', 'Third Contact Response Status',
    'Third Contact Response Date', 'Third Contact Meeting Date'
  ],
  'Agent D': [
    'Company Name', 'Company Size', 'Year Founded', 'Company Website',
    'Company Domain', 'Industry', 'Services Offered', 'Possible Need',
    'Founder Name', 'Founder Email', 'Founder LinkedIn',
    'Founder Email 1 — Date Sent', 'Founder Email 1 — Status',
    'Founder Email 2 — Date Sent', 'Founder Email 2 — Status',
    'Founder Email 3 — Date Sent', 'Founder Email 3 — Status',
    'Second Contact Name', 'Second Contact Email', 'Second Contact LinkedIn',
    'Second Contact Email 1 — Date Sent', 'Second Contact Email 1 — Status',
    'Second Contact Email 2 — Date Sent', 'Second Contact Email 2 — Status',
    'Second Contact Email 3 — Date Sent', 'Second Contact Email 3 — Status',
    'Third Contact Name', 'Third Contact Email', 'Third Contact LinkedIn',
    'Third Contact Email 1 — Date Sent', 'Third Contact Email 1 — Status',
    'Third Contact Email 2 — Date Sent', 'Third Contact Email 2 — Status',
    'Third Contact Email 3 — Date Sent', 'Third Contact Email 3 — Status',
    'Founder Response Status', 'Founder Response Date', 'Founder Meeting Date',
    'Second Contact Response Status', 'Second Contact Response Date',
    'Second Contact Meeting Date', 'Third Contact Response Status',
    'Third Contact Response Date', 'Third Contact Meeting Date'
  ],
  'LinkedIn DM': [
    'LinkedIn Name', 'LinkedIn Link', 'Company Name', 'Role Pitched For',
    'Date of Connection', 'Connection Status', 'DM 1', 'DM 1 Date', 'DM 2',
    'DM 2 Date', 'DM 3', 'DM 3 Date', 'Connection Accepted Date',
    'Response Status', 'Response Date', 'Meeting Booked Date'
  ]
};

export const STATE_HEADERS = ['key', 'value'];

export function columnIndex(title, name, liveHeaders) {
  const list = liveHeaders ?? HEADERS[title] ?? [];
  return list.findIndex((value) => String(value ?? '').trim() === name);
}

export function ensureRow(row, title) {
  const padded = Array.isArray(row) ? [...row] : [];
  const length = HEADERS[title]?.length ?? 0;
  while (padded.length < length) {
    padded.push('');
  }
  return padded;
}

export function getValue(row, title, name, liveHeaders) {
  const padded = ensureRow(row, title);
  const index = columnIndex(title, name, liveHeaders);
  return index < 0 ? '' : padded[index] ?? '';
}

export function setValue(row, title, name, value, liveHeaders) {
  const padded = ensureRow(row, title);
  const index = columnIndex(title, name, liveHeaders);
  if (index >= 0) {
    padded[index] = value;
  }
  return padded;
}

export function appendNote(row, title, note, liveHeaders) {
  const current = String(getValue(row, title, 'Notes', liveHeaders) ?? '').trim();
  const next = current ? `${current}\n${note}` : note;
  return setValue(row, title, 'Notes', next, liveHeaders);
}

export function missingHeaders(title, liveHeaders) {
  const expected = HEADERS[title] ?? [];
  const present = new Set((liveHeaders ?? []).map((value) => String(value ?? '').trim()));
  return expected.filter((name) => name && !present.has(name));
}
