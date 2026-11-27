export async function sendMail(gmail, to, subject, body, threadId, cc) {
  const headers = [
    `To: ${to}`,
    ...(cc ? [`Cc: ${cc}`] : []),
    'Content-Type: text/plain; charset=UTF-8',
    `Subject: ${subject}`
  ];
  const raw = [...headers, '', body].join('\n');
  const requestBody = {
    raw: Buffer.from(raw).toString('base64url')
  };
  if (threadId) {
    requestBody.threadId = threadId;
  }
  const response = await gmail.users.messages.send({ userId: 'me', requestBody });
  return response.data;
}

export function addCalendarDays(date, days) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function isDue(sendDate, today, days) {
  if (!sendDate) {
    return false;
  }
  return addCalendarDays(sendDate, days) <= today;
}

export function headerValue(headers, name) {
  const found = (headers ?? []).find((header) => String(header.name).toLowerCase() === String(name).toLowerCase());
  return found?.value ?? '';
}

export function parseGmailDate(value) {
  const date = new Date(String(value ?? ''));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

export async function listApplicationConfirmations(gmail) {
  const list = await gmail.users.messages.list({
    userId: 'me',
    q: 'in:anywhere -in:sent newer_than:7d (subject:"application received" OR subject:"application submitted" OR subject:"application confirmation")',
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
      date: parseGmailDate(headerValue(headers, 'Date')) || headerValue(headers, 'Date')
    });
  }

  return details;
}

export async function hasSentReport(gmail, subjectPrefix) {
  const list = await gmail.users.messages.list({
    userId: 'me',
    q: `in:sent newer_than:7d subject:"${subjectPrefix}"`,
    maxResults: 10
  });
  return (list.data.messages ?? []).length > 0;
}

export function threadIdFromNotes(notes) {
  const match = String(notes ?? '').match(/Thread:\s*([A-Za-z0-9_-]+)/i);
  return match?.[1] ?? '';
}

export function isAutoReply(text) {
  const value = String(text ?? '').toLowerCase();
  return /automatic reply|auto-reply|out of office|delivery status notification|mail delivery failed|undeliverable|mailer-daemon/.test(value);
}

export function classifyReply(text) {
  const value = String(text ?? '').toLowerCase();
  if (/not interested|no thanks|not a fit|unfortunately|please stop|do not contact|remove me|no longer hiring/.test(value)) {
    return 'Negative';
  }
  if (/interested|let's|lets|happy to|schedule|meet|call|please send|tell me more|sounds good|reached out/.test(value)) {
    return 'Positive';
  }
  return 'Ambiguous';
}

export function stopCompany(rows, company) {
  const needle = String(company ?? '').trim().toLowerCase();
  if (!needle) {
    return rows;
  }
  return rows.map((row) => {
    const values = Object.values(row ?? {}).map((value) => String(value ?? '').toLowerCase());
    if (!values.some((value) => value.includes(needle))) {
      return row;
    }
    const next = [...row];
    next[12] = 'STOPPED';
    next[next.length - 1] = 'Reply detected. Future sends cancelled.';
    return next;
  });
}
