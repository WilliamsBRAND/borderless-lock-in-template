import { describe, expect, it } from 'vitest';
import { addCalendarDays, isDue } from '../src/gmail.mjs';

describe('cadence', () => {
  it('adds calendar days', () => {
    expect(addCalendarDays('2026-12-04', 3)).toBe('2026-12-07');
  });

  it('does not send before three days', () => {
    expect(isDue('2026-12-04', '2026-12-06', 3)).toBe(false);
  });

  it('sends on the third day', () => {
    expect(isDue('2026-12-04', '2026-12-07', 3)).toBe(true);
  });
});
