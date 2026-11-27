import { readFile, writeFile } from 'node:fs/promises';
import { writeConfig } from '../src/config.mjs';
import { ensureGwsSignedIn, resolveCredentials } from '../src/google-auth.mjs';
import { googleClients } from '../src/google.mjs';
import { ensureGhSignedIn, createPrivateRepo, setSecret, commitAndPush } from '../src/github.mjs';
import { copyTracker, ensureStructure, verifyTracker } from '../src/tracker.mjs';
import { previewDrafts } from '../src/agents/common.mjs';

const answersPath = 'intake/answers.md';

try {
  await readFile(answersPath, 'utf8');
} catch {
  throw new Error(`Missing ${answersPath}. Copy intake/answers.example.md and fill it first.`);
}

const answers = await readFile(answersPath, 'utf8');
const profile = await writeConfig(answers);

ensureGwsSignedIn();
ensureGhSignedIn();

const credentials = await resolveCredentials();
const google = googleClients(credentials);

const sheetId = await copyTracker(google.drive, profile.NAME);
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

console.log(`Setup complete.`);
console.log(`Private repo: ${repoName}`);
console.log(`Sheet ID: ${sheetId}`);
console.log(`No emails were sent.`);
