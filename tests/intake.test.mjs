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
ACHIEVEMENTS: Led launch that increased trials 20%; Built reporting system used by 30 people; Reduced churn 12%
PREVIOUS_COMPANY: Acme
YEARS_EXPERIENCE: 8
PROFESSIONAL_FIELD: Product marketing
SKILLS: Positioning, Launch strategy
CAREER_DIRECTION: International product marketing leadership
OUTCOME_STATEMENTS: More qualified pipeline; Faster launch cycles
ENGAGEMENT_TYPES: full-time
CV_LINK: https://docs.google.com/document/d/abc/edit
PORTFOLIO_LINK: https://example.com
LINKEDIN: https://linkedin.com/in/ada
WEBSITE:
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

  it('fails when achievements are missing', () => {
    expect(() => parseAnswers(valid.replace(/^ACHIEVEMENTS:.*$/m, 'ACHIEVEMENTS:'))).toThrow(/ACHIEVEMENTS/);
  });
});
