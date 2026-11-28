import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseAnswers, splitList } from './intake.mjs';

export async function writeConfig(markdownText) {
  const a = parseAnswers(markdownText);
  await mkdir('config', { recursive: true });

  await writeFile('config/profile.json', JSON.stringify({
    name: a.NAME,
    email: a.EMAIL,
    gmail: a.GMAIL,
    lookingFor: a.LOOKING_FOR,
    achievements: splitList(a.ACHIEVEMENTS),
    previousCompany: a.PREVIOUS_COMPANY,
    yearsExperience: a.YEARS_EXPERIENCE,
    professionalField: a.PROFESSIONAL_FIELD,
    skills: splitList(a.SKILLS),
    careerDirection: a.CAREER_DIRECTION,
    outcomeStatements: splitList(a.OUTCOME_STATEMENTS),
    engagementTypes: splitList(a.ENGAGEMENT_TYPES),
    cvLink: a.CV_LINK,
    portfolioLink: a.PORTFOLIO_LINK,
    linkedin: a.LINKEDIN,
    website: a.WEBSITE,
    approvedIntake: a.APPROVED === 'yes'
  }, null, 2));

  await writeFile('config/search.json', JSON.stringify({
    roles: splitList(a.TARGET_ROLES),
    services: splitList(a.SERVICES),
    industries: splitList(a.INDUSTRIES),
    countries: splitList(a.COUNTRIES),
    seniority: a.SENIORITY,
    pay: a.PAY,
    workArrangement: a.WORK_ARRANGEMENT,
    loomLinks: splitList(a.LOOM_LINKS)
  }, null, 2));

  await writeFile('config/email.json', JSON.stringify({
    testMailbox: a.TEST_MAILBOX,
    templatesApprovedSeed: a.APPROVED === 'yes'
  }, null, 2));

  await writeFile('config/approval.json', JSON.stringify({
    templatesApproved: false,
    contactQueueApproved: false,
    realOutreachEnabled: false
  }, null, 2));

  let sheetId = '';
  try {
    sheetId = JSON.parse(await readFile('config/tracker.json', 'utf8')).sheetId || '';
  } catch {
    void 0;
  }
  await writeFile('config/tracker.json', JSON.stringify({ sheetId }, null, 2));

  return a;
}
