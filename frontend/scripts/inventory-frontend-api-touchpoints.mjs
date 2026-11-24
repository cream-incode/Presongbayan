import fs from 'node:fs';
import path from 'node:path';

const root = 'src';
const extensions = new Set(['.js', '.jsx', '.ts', '.tsx']);
const patterns = [
  ['Base44 SDK / client', /@base44\/sdk|@\/api\/base44Client|base44\.(entities|auth|integrations|functions)/g],
  ['React Query', /useQuery\(|useMutation\(|useQueryClient\(/g],
  ['Direct fetch calls', /fetch\(/g],
  ['Axios calls/imports', /axios|\bAxios\b/g],
];
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return extensions.has(path.extname(full)) ? [full] : [];
  });
}
const results = [];
for (const file of walk(root)) {
  const source = fs.readFileSync(file, 'utf8');
  const hits = patterns.map(([label, regex]) => {
    regex.lastIndex = 0;
    const count = [...source.matchAll(regex)].length;
    return { label, count };
  }).filter(x => x.count);
  if (hits.length) results.push({ file, hits });
}
console.log('Frontend API integration touchpoint inventory (read-only scan)');
console.log(`Files scanned: ${walk(root).length}`);
console.log(`Files with integration/query touchpoints: ${results.length}`);
for (const { file, hits } of results) {
  console.log(`\n${file}`);
  for (const { label, count } of hits) console.log(`  ${label}: ${count}`);
}
console.log('\nScope note: inventory only. No API/backend behavior or files were modified.');
