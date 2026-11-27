import { context } from '../src/agents/common.mjs';
import { sendMail } from '../src/gmail.mjs';

const ctx = await context();
const mailbox = ctx.email.testMailbox;

if (!mailbox) {
  throw new Error('TEST_MAILBOX is missing from config/email.json.');
}

const sent = await sendMail(
  ctx.google.gmail,
  mailbox,
  'Borderless Lock-In test email',
  'This is a test email from your Borderless Lock-In setup. Reply to this email to test the stop rule.'
);

console.log(`Test email sent. Message ID: ${sent.id}`);
