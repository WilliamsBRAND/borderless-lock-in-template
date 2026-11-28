import { execFileSync } from 'node:child_process';

function run(command, args, options = {}) {
  return execFileSync(command, args, options);
}

function runGit(args, options = {}) {
  return run('git', args, options);
}

function runGh(args, options = {}) {
  return run('gh', args, options);
}

export function ensureGitRepo() {
  try {
    runGit(['rev-parse', '--is-inside-work-tree'], { stdio: 'pipe' });
  } catch {
    runGit(['init', '-b', 'main'], { stdio: 'pipe' });
  }
}

export function ensureGhSignedIn() {
  const output = runGh(['auth', 'status', '--hostname', 'github.com'], {
    encoding: 'utf8',
    stdio: 'pipe'
  });
  if (!output.includes('github.com')) {
    throw new Error('GitHub CLI is not signed in to github.com.');
  }
}

export function createPrivateRepo(name) {
  ensureGitRepo();
  let currentRemote = '';
  try {
    currentRemote = runGit(['remote', 'get-url', 'origin'], {
      encoding: 'utf8',
      stdio: 'pipe'
    }).trim();
  } catch {
    void 0;
  }
  if (currentRemote.includes(name)) {
    return;
  }
  try {
    runGit(['remote', 'remove', 'origin'], { stdio: 'pipe' });
  } catch {
    void 0;
  }
  runGh(['repo', 'create', name, '--private', '--source=.', '--remote=origin', '--push'], {
    stdio: 'inherit'
  });
}

export function setSecret(name, key, value) {
  const owner = runGh(['api', 'user', '--jq', '.login'], {
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe']
  }).trim();
  runGh(['secret', 'set', key, '--repo', `${owner}/${name}`], {
    input: String(value),
    stdio: ['pipe', 'pipe', 'pipe']
  });
}

export async function commitAndPush(message) {
  ensureGitRepo();
  runGit(['add', '-A'], { stdio: 'pipe' });
  try {
    runGit(['commit', '-m', message], { stdio: 'pipe' });
  } catch (error) {
    const text = String(error?.stderr ?? error?.message ?? '');
    if (!/nothing to commit|no changes added/i.test(text)) {
      throw error;
    }
  }
  runGit(['push', '-u', 'origin', 'HEAD'], { stdio: 'inherit' });
}
