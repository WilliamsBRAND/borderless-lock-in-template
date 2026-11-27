import { z } from 'zod';

const answerSchema = z.object({
  NAME: z.string().min(1),
  EMAIL: z.string().email(),
  LOOKING_FOR: z.enum(['job', 'clients', 'both']),
  TARGET_ROLES: z.string().min(1),
  SERVICES: z.string().default(''),
  INDUSTRIES: z.string().min(1),
  COUNTRIES: z.string().min(1),
  SENIORITY: z.string().default(''),
  PAY: z.string().default(''),
  WORK_ARRANGEMENT: z.string().default(''),
  ACHIEVEMENTS: z.string().min(1),
  PREVIOUS_COMPANY: z.string().default(''),
  YEARS_EXPERIENCE: z.string().min(1),
  PROFESSIONAL_FIELD: z.string().min(1),
  SKILLS: z.string().default(''),
  CAREER_DIRECTION: z.string().default(''),
  OUTCOME_STATEMENTS: z.string().default(''),
  ENGAGEMENT_TYPES: z.string().default(''),
  CV_LINK: z.string().default(''),
  PORTFOLIO_LINK: z.string().default(''),
  LINKEDIN: z.string().default(''),
  WEBSITE: z.string().default(''),
  LOOM_LINKS: z.string().default(''),
  GMAIL: z.string().email(),
  TEST_MAILBOX: z.string().email(),
  APPROVED: z.enum(['yes', 'no']).default('no')
}).superRefine((answers, context) => {
  if ((answers.LOOKING_FOR === 'clients' || answers.LOOKING_FOR === 'both') && !answers.SERVICES.trim()) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['SERVICES'],
      message: 'SERVICES is required when looking for clients.'
    });
  }
});

export function parseAnswers(markdown) {
  const answers = {};
  for (const line of markdown.split('\n')) {
    const match = line.match(/^([A-Z_]+):\s*(.*)$/);
    if (match) {
      answers[match[1]] = match[2].trim();
    }
  }
  const parsed = answerSchema.safeParse(answers);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Intake answers incomplete: ${fields}`);
  }
  return parsed.data;
}

export function splitList(value) {
  return String(value ?? '')
    .split(/[;,|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
