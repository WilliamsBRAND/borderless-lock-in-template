import { runClientAgent } from './client-outreach.mjs';

try {
  await runClientAgent('Agent C');
} catch (error) {
  console.error(error?.message ?? String(error));
  process.exitCode = 1;
}
