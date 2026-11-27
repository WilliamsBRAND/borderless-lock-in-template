import { describe, expect, it } from 'vitest';
import { applyReply, extractCompany } from '../src/replies.mjs';
import { HEADERS } from '../src/headers.mjs';

describe('reply handling', () => {
  it('stops a matching company sequence', () => {
    const liveHeaders = HEADERS['Agents B'];
    const row = Array(liveHeaders.length).fill('');
    row[liveHeaders.indexOf('Company Name')] = 'Test Company';
    row[liveHeaders.indexOf('Notes')] = 'Thread: thread-123';

    const changed = applyReply([row], 'Agents B', {
      company: 'Test Company',
      threadId: 'thread-123',
      from: 'person@example.com',
      date: '2026-11-27',
      subject: 'Re: Role at Test Company',
      snippet: 'Thanks, I am interested.',
      autoReply: false
    }, liveHeaders);

    expect(changed).toBe(true);
    expect(row[liveHeaders.indexOf('Overall Response')]).toBe('Positive');
  });

  it('ignores automatic replies', () => {
    const liveHeaders = HEADERS['Agents B'];
    const row = Array(liveHeaders.length).fill('');
    row[liveHeaders.indexOf('Company Name')] = 'Test Company';

    expect(applyReply([row], 'Agents B', {
      company: 'Test Company',
      threadId: '',
      from: 'mailer-daemon@example.com',
      date: '2026-11-27',
      subject: 'Automatic reply',
      snippet: 'I am out of office.',
      autoReply: true
    }, liveHeaders)).toBe(false);
  });

  it('extracts a company from a subject', () => {
    expect(extractCompany('Re: Product Marketing Manager | Acme')).toBe('Product Marketing Manager');
  });
});
