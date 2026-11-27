import { execFileSync } from 'node:child_process';

const isWindows = process.platform === 'win32';

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    shell: isWindows,
    ...options
  });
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
  try {
    runGit(['remote', 'remove', 'origin'], { stdio: 'pipe' });
  } catch {
    void 0;
  }
  runGh(['repo', 'create', name, '--private', '--source=.', '--remote=origin', '--push', '--confirm'], {
    stdio: 'inherit'
  });
}

export function setSecret(name, key, value) {
  runGh(['secret', 'set', key, '--repo', name, '--body', String(value)], {
    stdio: 'pipe'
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
