import { stopCompany } from '../src/gmail.mjs';

const rows = [[
  'Test Company', 'Test Role', 'test@example.com', '', 'Approved', '', 'first_email', '',
  'manual', '', 'Test Person', '', 'QUEUED', '', 'Queued for test'
]];

const updated = stopCompany(rows, 'Test Company');

if (updated[0][12] !== 'STOPPED') {
  throw new Error('Reply stop logic failed.');
}

console.log('Reply stop confirmed. Next follow-up would be skipped.');
