import { runClientAgent } from './client-outreach.mjs';

try {
  await runClientAgent('Agent D');
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
