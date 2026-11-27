import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const files = [
  '.github/workflows/agent-a.yml',
  '.github/workflows/agent-b.yml',
  '.github/workflows/agent-c.yml',
  '.github/workflows/reply-check.yml'
];

describe('scheduled workflows', () => {
  it('uses UTC cron values that match WAT schedules', async () => {
    const expected = {
      '.github/workflows/agent-a.yml': ["0 6 * * *"],
      '.github/workflows/agent-b.yml': ["0 6 * * 5", "0 18 * * 5", "0 7 * * 6", "0 8 * * 1,3"],
      '.github/workflows/agent-c.yml': ["0 11 * * 1-5"],
      '.github/workflows/reply-check.yml': ["0 19 * * *"]
    };

    for (const file of files) {
      const text = await readFile(file, 'utf8');
      for (const cron of expected[file]) {
        expect(text).toContain(`cron: '${cron}'`);
      }
      expect(text).not.toContain('timezone: Africa/Lagos');
    }
  });

  it('maps Agent B schedules to the correct mode', async () => {
    const text = await readFile('.github/workflows/agent-b.yml', 'utf8');
    expect(text).toContain("github.event.schedule == '0 6 * * 5' && 'friday_report'");
    expect(text).toContain("github.event.schedule == '0 18 * * 5' && 'first_email'");
    expect(text).toContain("github.event.schedule == '0 7 * * 6' && 'backup'");
    expect(text).toContain("github.event.schedule == '0 8 * * 1,3' && 'follow_up'");
  });
});
