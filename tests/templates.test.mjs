import { describe, expect, it } from 'vitest';
import { renderTemplate, unresolvedPlaceholders } from '../src/agents/common.mjs';
import { JOB_TEMPLATES, CLIENT_TEMPLATES } from '../src/templates.mjs';

describe('templates', () => {
  it('fills both placeholder formats', () => {
    const text = 'Hi {{First Name}}, we can help [Company Name].';
    expect(renderTemplate(text, { 'First Name': 'Ada', 'Company Name': 'Acme' })).toBe('Hi Ada, we can help Acme.');
  });

  it('detects unresolved placeholders', () => {
    expect(unresolvedPlaceholders('Apply [Role] at {{Company Name}}')).toEqual(['[Role]']);
  });

  it('keeps the Notion email structure', () => {
    expect(JOB_TEMPLATES.email1.body).toContain('I led [Initiative or Responsibility]');
    expect(JOB_TEMPLATES.email2.body).toContain('also open to [Preferred Employment or Engagement Types]');
    expect(JOB_TEMPLATES.email3.body).toContain('short practical test');
    expect(CLIENT_TEMPLATES.email1.body).toContain('Verified Business Signal');
    expect(CLIENT_TEMPLATES.email2.body).toContain('Loom Video Link');
    expect(CLIENT_TEMPLATES.email3.body).toContain('small project');
  });
});
