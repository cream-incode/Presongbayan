import { spawnSync } from 'node:child_process';
const checks = [
  ['Source syntax audit', 'audit-source-syntax.mjs'],
  ['Route/import audit', 'audit-frontend.mjs'],
  ['Router compatibility audit', 'audit-router-compat.mjs'],
  ['Package-lock audit', 'audit-package-lock.mjs'],
  ['API touchpoint inventory', 'inventory-frontend-api-touchpoints.mjs'],
];
let failed = false;
for (const [label, script] of checks) {
  console.log(`\n===== ${label} =====`);
  const result = spawnSync(process.execPath, [`scripts/${script}`], { encoding: 'utf8' });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) {
    console.log(`RESULT: FAILED or findings (exit ${result.status})`);
    failed = true;
  } else console.log('RESULT: PASSED');
}
console.log(`\nOverall static audit status: ${failed ? 'CHECKS WITH FINDINGS' : 'ALL PASSED'}`);
if (failed) process.exitCode = 1;
