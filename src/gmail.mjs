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

export function stopCompany(rows, company) {
  const needle = String(company ?? '').toLowerCase();
  return rows.map((row) => {
    const matches = [row[0], row[1]]
      .map((value) => String(value ?? '').toLowerCase())
      .includes(needle);
    if (!matches) {
      return row;
    }
    if (row.length > 12) {
      row[12] = 'STOPPED';
    }
    row[row.length - 1] = 'Reply detected. Future sends cancelled.';
    return row;
  });
}
