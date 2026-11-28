import { readFile, writeFile } from 'node:fs/promises';
import { writeConfig } from '../src/config.mjs';
import { ensureGwsSignedIn, resolveCredentials } from '../src/google-auth.mjs';
import { googleClients } from '../src/google.mjs';
import { ensureGhSignedIn, createPrivateRepo, setSecret, commitAndPush } from '../src/github.mjs';
import { copyTracker, ensureStructure, verifyTracker } from '../src/tracker.mjs';
import { previewDrafts } from '../src/agents/common.mjs';

const answersPath = 'intake/answers.md';

async function setup() {
  let markdown;
  try {
    markdown = await readFile(answersPath, 'utf8');
  } catch {
    throw new Error(`Missing ${answersPath}. Copy intake/answers.example.md, fill it, set APPROVED: yes, then run npm run setup again.`);
  }

  const profile = await writeConfig(markdown);
  if (profile.APPROVED !== 'yes') {
    throw new Error('Set APPROVED: yes in intake/answers.md after checking every answer, then run npm run setup again.');
  }

  ensureGwsSignedIn();
  ensureGhSignedIn();

  const credentials = await resolveCredentials();
  const google = googleClients(credentials);

  const savedSheetId = JSON.parse(await readFile('config/tracker.json', 'utf8')).sheetId;
  const sheetId = savedSheetId || await copyTracker(google.drive, profile.NAME);
  await ensureStructure(google.sheets, sheetId);
  await verifyTracker(google.sheets, sheetId);
  await writeFile('config/tracker.json', JSON.stringify({ sheetId }, null, 2));

  const repoName = `borderless-lock-in-${profile.NAME.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  createPrivateRepo(repoName);
  setSecret(repoName, 'GOOGLE_CREDENTIALS', JSON.stringify(credentials));
  setSecret(repoName, 'SHEET_ID', sheetId);
  setSecret(repoName, 'STUDENT_EMAIL', profile.EMAIL);

  await commitAndPush('chore: configure Borderless Lock-In tracker');
  await previewDrafts(sheetId);

  console.log('Setup complete. No emails were sent.');
  console.log(`Private repo: ${repoName}`);
  console.log(`Sheet ID: ${sheetId}`);
  console.log('Next steps: open the new private repo, read START-HERE.md, run npm run test:send, reply to the test email, then run npm run reply:check.');
  console.log('After that, open config/approval.json and set templatesApproved, contactQueueApproved and realOutreachEnabled to true only when you are ready.');
}

try {
  await setup();
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
