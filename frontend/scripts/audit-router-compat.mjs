import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('src');
const files = [];
const findings = [];
const tanstackFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(jsx?|tsx?)$/.test(entry.name)) files.push(file);
  }
}
walk(root);
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file);
  if (content.includes('@tanstack/react-router')) {
    tanstackFiles.push(rel);
    const imports = [...content.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']@tanstack\/react-router["']/g)];
    if (file !== path.resolve(root, 'lib/routeMetadataCompat.js') && (!imports.length || imports.some(m => m[1].split(',').map(s => s.trim()).filter(Boolean).some(name => name !== 'createFileRoute')))) {
      findings.push(`${rel}: import is not limited to createFileRoute`);
    }
  }
  for (const term of ['activeProps', 'inactiveProps', 'activeOptions']) if (content.includes(term)) findings.push(`${rel}: legacy navigation prop ${term}`);
}
console.log(`Source files scanned: ${files.length}`);
console.log(`Files with TanStack Router import: ${tanstackFiles.length}`);
console.log('Expected remaining TanStack Router import: createFileRoute metadata only.');
console.log(`Compatibility findings: ${findings.length}`);
if (findings.length) console.log(findings.join('\n'));
if (findings.length) process.exitCode = 1;
