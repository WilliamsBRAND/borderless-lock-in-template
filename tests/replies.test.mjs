import { describe, expect, it } from 'vitest';
import { recordReply, extractCompany } from '../src/replies.mjs';

describe('reply handling', () => {
  it('stops a matching company sequence', () => {
    const rows = [[
      'Test Company', 'Test Role', 'a@example.com', '', 'Approved', '', 'first_email', '',
      'manual', '', 'A', '', 'QUEUED', '', 'Queued'
    ]];
    expect(recordReply(rows, 'Test Company')[0][12]).toBe('STOPPED');
  });

  it('extracts a company from a subject', () => {
    expect(extractCompany('Re: Product Marketing Manager | Acme')).toBe('Product Marketing Manager');
  });
});
