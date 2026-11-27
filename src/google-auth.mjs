import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const isWindows = process.platform === 'win32';
const gwsCommand = 'gws';

function runGws(args, options = {}) {
  return execFileSync(gwsCommand, args, {
    shell: isWindows,
    ...options
  });
}

function validate(credentials) {
  if (!credentials.client_id || !credentials.client_secret || !credentials.refresh_token) {
    throw new Error('Google credentials are missing client_id, client_secret or refresh_token.');
  }
  return credentials;
}

export function ensureGwsSignedIn() {
  try {
    runGws(['auth', 'status'], { stdio: 'pipe' });
  } catch {
    runGws(['auth', 'login', '-s', 'drive,sheets,gmail'], { stdio: 'inherit' });
  }
}

export async function resolveCredentials() {
  if (process.env.GOOGLE_CREDENTIALS_FILE) {
    const raw = await readFile(process.env.GOOGLE_CREDENTIALS_FILE, 'utf8');
    return validate(JSON.parse(raw));
  }

  if (process.env.GOOGLE_CREDENTIALS) {
    return validate(JSON.parse(process.env.GOOGLE_CREDENTIALS));
  }

  ensureGwsSignedIn();
  const raw = runGws(['auth', 'export', '--unmasked'], { encoding: 'utf8' });
  return validate(JSON.parse(raw));
}

export const googleCredentials = resolveCredentials;
