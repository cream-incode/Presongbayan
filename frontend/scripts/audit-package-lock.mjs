import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const problems = [];
const root = lock.packages?.[''];
if (!root) problems.push('package-lock.json is missing its root package record.');
if (lock.lockfileVersion !== 3) problems.push(`Expected lockfileVersion 3, got ${lock.lockfileVersion}.`);
for (const section of ['dependencies', 'devDependencies']) {
  const declared = pkg[section] ?? {};
  const lockedRoot = root?.[section] ?? {};
  for (const [name, version] of Object.entries(declared)) {
    if (!(name in lockedRoot)) problems.push(`${section}: root lock metadata missing ${name}`);
    else if (lockedRoot[name] !== version) problems.push(`${section}: root lock metadata mismatch for ${name} (${version} vs ${lockedRoot[name]})`);
    if (!lock.packages?.[`node_modules/${name}`]) problems.push(`Lockfile has no package record for direct dependency ${name}`);
  }
}
for (const [name, version] of Object.entries(pkg.overrides ?? {})) {
  if (root?.overrides?.[name] !== version) problems.push(`Root lock override mismatch for ${name}`);
}
const stack = ['react', 'react-dom', 'react-router-dom', 'vite', 'typescript', 'tailwindcss', '@tailwindcss/vite'];
console.log(`Lockfile version: ${lock.lockfileVersion}`);
console.log(`Package records: ${Object.keys(lock.packages ?? {}).length}`);
console.log(`Direct dependencies: ${Object.keys(pkg.dependencies ?? {}).length}`);
console.log(`Direct devDependencies: ${Object.keys(pkg.devDependencies ?? {}).length}`);
console.log('Target stack declarations:');
for (const name of stack) console.log(`  ${name}: ${pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? 'MISSING'}`);
console.log(`Package-lock metadata findings: ${problems.length}`);
if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1; }
