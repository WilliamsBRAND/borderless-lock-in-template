import { describe, expect, it } from 'vitest';
import { parseAnswers } from '../src/intake.mjs';

const valid = `NAME: Ada Okafor
EMAIL: ada@example.com
LOOKING_FOR: job
TARGET_ROLES: Product Marketing Manager
SERVICES:
INDUSTRIES: SaaS
COUNTRIES: United Kingdom, United States
SENIORITY:
PAY:
WORK_ARRANGEMENT: remote
CV_LINK: https://docs.google.com/document/d/abc/edit
PORTFOLIO_LINK: https://example.com
LINKEDIN: https://linkedin.com/in/ada
LOOM_LINKS:
GMAIL: ada@gmail.com
TEST_MAILBOX: ada-test@gmail.com
APPROVED: no`;

describe('parseAnswers', () => {
  it('parses a complete intake', () => {
    expect(parseAnswers(valid).LOOKING_FOR).toBe('job');
  });

  it('fails when a required field is missing', () => {
    expect(() => parseAnswers(valid.replace('EMAIL: ada@example.com\n', ''))).toThrow(/EMAIL/);
  });
});
