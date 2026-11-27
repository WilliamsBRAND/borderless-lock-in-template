import { describe, expect, it } from 'vitest';
import { HEADERS, columnIndex, ensureRow, missingHeaders, setValue } from '../src/headers.mjs';

describe('tracker headers', () => {
  it('uses the live Agent A headers', () => {
    expect(HEADERS['Agent A'][0]).toBe('Company Name');
    expect(HEADERS['Agent A'][17]).toBe('Rejection Date');
    expect(columnIndex('Agent A', 'Hiring Link')).toBe(2);
  });

  it('pads rows before writing by header name', () => {
    const row = ensureRow([], 'Agent A');
    const next = setValue(row, 'Agent A', 'Company Name', 'Acme');
    expect(next[0]).toBe('Acme');
    expect(next).toHaveLength(HEADERS['Agent A'].length);
  });

  it('reports missing headers without changing them', () => {
    expect(missingHeaders('LinkedIn DM', ['LinkedIn Name', 'LinkedIn Link'])).toContain('Company Name');
  });
});
