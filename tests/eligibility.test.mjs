import { describe, expect, it } from 'vitest';
import { checkNigeriaEligibility } from '../src/agents/common.mjs';

describe('checkNigeriaEligibility', () => {
  it('accepts explicit worldwide hiring', () => {
    expect(checkNigeriaEligibility('Open to candidates worldwide.').answer).toBe('Yes');
  });

  it('rejects an explicit restriction', () => {
    expect(checkNigeriaEligibility('US only.').answer).toBe('No');
  });

  it('marks remote as unclear', () => {
    expect(checkNigeriaEligibility('Remote role, EMEA time zones.').answer).toBe('Unclear');
  });
});
