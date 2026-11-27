import { applyReply } from '../src/replies.mjs';
import { HEADERS, ensureRow, setValue } from '../src/headers.mjs';

try {
  const liveHeaders = HEADERS['Agents B'];
  let row = ensureRow([], 'Agents B');
  row = setValue(row, 'Agents B', 'Company Name', 'Test Company', liveHeaders);
  row = setValue(row, 'Agents B', 'Overall Response', '', liveHeaders);
  row = setValue(row, 'Agents B', 'Notes', 'Thread: test-thread', liveHeaders);

  const reply = {
    company: 'Test Company',
    threadId: 'test-thread',
    from: 'test@example.com',
    date: '2026-11-27',
    subject: 'Re: Desired Role at Test Company',
    snippet: 'Thanks, I am interested.',
    autoReply: false
  };

  const rows = [row];
  const changed = applyReply(rows, 'Agents B', reply, liveHeaders);
  if (!changed) {
    throw new Error('Reply stop logic failed.');
  }
  console.log('Reply stop confirmed. Next follow-up would be skipped.');
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
