import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('package.json'));
let ts;
try {
  // Prefer the project's installed TypeScript so this script works after npm install.
  ts = require('typescript');
} catch {
  // This environment may provide a global parser when project dependencies are unavailable.
  try {
    ts = require('/usr/local/slides_js/node_modules/typescript');
  } catch {
    console.error('TypeScript parser is unavailable. Install project dependencies first.');
    process.exit(2);
  }
}
const root = path.resolve('src');
const extensions = new Set(['.js', '.jsx', '.ts', '.tsx']);
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (extensions.has(path.extname(entry.name))) files.push(full);
  }
}
walk(root);
let errors = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const ext = path.extname(file);
const kind =
  ext === '.tsx' ? ts.ScriptKind.TSX :
  ext === '.jsx' ? ts.ScriptKind.JSX :
  ext === '.ts' ? ts.ScriptKind.TS :
  ts.ScriptKind.JS;
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  for (const d of parsed.parseDiagnostics ?? []) {
    errors++;
    const pos = parsed.getLineAndCharacterOfPosition(d.start ?? 0);
    console.error(`${path.relative(process.cwd(), file)}:${pos.line + 1}:${pos.character + 1} ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
  }
}
console.log(`Source files parsed: ${files.length}`);
console.log(`Syntax errors: ${errors}`);
if (errors) process.exitCode = 1;
else console.log('RESULT: PASSED (syntax parsing only; no type or build verification)');
