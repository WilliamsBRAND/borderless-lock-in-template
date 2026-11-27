import { describe, expect, it } from 'vitest';
import { dedupeByUrl } from '../src/agents/common.mjs';

describe('dedupeByUrl', () => {
  it('removes rows that already have the same URL', () => {
    const existing = [['Role', 'Company', 'https://example.com/job/1']];
    const incoming = [
      { url: 'https://example.com/job/1' },
      { url: 'https://example.com/job/2' }
    ];
    expect(dedupeByUrl(existing, incoming)).toHaveLength(1);
  });

  it('removes duplicate URLs inside the incoming batch', () => {
    const incoming = [
      { url: 'https://example.com/job/1' },
      { url: 'https://example.com/job/1' }
    ];
    expect(dedupeByUrl([], incoming)).toHaveLength(1);
  });
});
