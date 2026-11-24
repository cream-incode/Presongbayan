import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve('src');
const files = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (/\.(jsx|tsx|js|ts)$/.test(item.name)) files.push(full);
  }
}
walk(src);
const appRouter = fs.readFileSync(path.join(src, 'AppRouter.tsx'), 'utf8');
const routeImports = [...appRouter.matchAll(/from\s+["']\.\/routes\/([^"']+)["']/g)].map(m => m[1]).filter(rel => !rel.startsWith('__root'));
const rootProviderImport = [...appRouter.matchAll(/from\s+["']\.\/routes\/__root(?:\.[^"']+)?["']/g)].length;
const unresolvedRoutes = routeImports.filter(rel => !resolveLocal(path.join(src, 'routes'), rel));
const mappedRouteFiles = routeImports.map(rel => resolveLocal(path.join(src, 'routes'), rel)).filter(Boolean);
const routeExportProblems = [];
const routeComponentProblems = [];
const routerStructureProblems = [];
for (const file of mappedRouteFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (!/export\s+(?:const|let|var)\s+Route\s*=/.test(content)) routeExportProblems.push(file);
  if (!/component\s*:/.test(content)) routeComponentProblems.push(file);
}
const leafRouteFiles = files.filter(f => f.startsWith(path.join(src, 'routes')) && f !== path.join(src, 'routes/__root.jsx') && /createFileRoute\(/.test(fs.readFileSync(f, 'utf8')) && !['__root', '_authed', '_site'].includes(path.parse(f).name));
const unmapped = leafRouteFiles.filter(f => !mappedRouteFiles.includes(f));
// Source-level guardrails for the manually assembled React Router DOM tree.
for (const groupName of ['siteChildren', 'authedChildren', 'publicRoutes']) {
  const match = appRouter.match(new RegExp(`const ${groupName} = \\[(.*?)\\];`, 's'));
  if (!match) {
    routerStructureProblems.push(`Missing route group: ${groupName}`);
    continue;
  }
  const pathValues = [...match[1].matchAll(/path:\s*'([^']*)'/g)].map(m => m[1]);
  const duplicates = pathValues.filter((value, index) => pathValues.indexOf(value) !== index);
  if (duplicates.length) routerStructureProblems.push(`${groupName} has duplicate path(s): ${duplicates.join(', ')}`);
}
for (const marker of ['<BrowserRouter>', '<Routes>', '<Route element={<RootProviders />}>', '<Route element={<SiteLayout />}>', '<Route element={<ReactRouterAuthLayout />}>', '<Route path="*" element={<NotFound />} />']) {
  if (!appRouter.includes(marker)) routerStructureProblems.push(`Missing router structure marker: ${marker}`);
}

// Compare each mapped React Router DOM path with the original createFileRoute metadata.
const routePathMetadataProblems = [];
const routeRefs = Object.fromEntries([...appRouter.matchAll(/import \{ Route as (R\d+) \} from ["']\.\/routes\/([^"']+)["']/g)].map(m => [m[1], m[2]]));
function normalizedPath(value) {
  const pathValue = value.replace(/\\\$([A-Za-z0-9_]+)/g, ':$1');
  return pathValue.length > 1 ? pathValue.replace(/\\\/$/, '') : pathValue;
}
for (const [groupName, prefix] of [['siteChildren', '/_site/'], ['authedChildren', '/_authed/'], ['publicRoutes', '/']]) {
  const groupMatch = appRouter.match(new RegExp(`const ${groupName} = \\[(.*?)\\];`, 's'));
  if (!groupMatch) continue;
  for (const match of groupMatch[1].matchAll(/\\{ path: ["']([^"']*)["'], element: (R\\d+)/g)) {
    const routePath = match[1];
    const ref = match[2];
    const imported = routeRefs[ref];
    if (!imported) { routePathMetadataProblems.push(`${groupName}:${routePath} -> missing import ${ref}`); continue; }
    const routeFile = resolveLocal(path.join(src, 'routes'), imported);
    if (!routeFile) continue;
    const routeContent = fs.readFileSync(routeFile, 'utf8');
    const metadata = routeContent.match(/createFileRoute\\(["']([^"']+)["']\\)/);
    if (!metadata) { routePathMetadataProblems.push(`${groupName}:${routePath} -> no route metadata`); continue; }
    let expected = prefix + routePath;
    if (groupName === 'siteChildren' && routePath === '') expected = '/_site/';
    if (groupName === 'authedChildren' && routePath === '') expected = '/_authed/';
    expected = expected.replace(/:([A-Za-z0-9_]+)/g, '$$$1');
    if (normalizedPath(metadata[1]) !== normalizedPath(expected)) routePathMetadataProblems.push(`${groupName}:${routePath} -> metadata ${metadata[1]}, expected ${expected}`);
  }
}

const localImportProblems = [];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const imports = [...content.matchAll(/(?:from\s*|import\s*)["']([^"']+)["']/g)].map(m => m[1]).filter(s => s.startsWith('.') || s.startsWith('@/'));
  for (const imp of imports) {
    const base = imp.startsWith('@/') ? path.join(src, imp.slice(2)) : path.resolve(path.dirname(file), imp);
    if (!resolveLocal(path.dirname(base), path.basename(base))) localImportProblems.push(`${path.relative(process.cwd(), file)} -> ${imp}`);
  }
}
function resolveLocal(baseDir, rel) {
  const base = path.resolve(baseDir, rel);
  const candidates = [base, ...['.js','.jsx','.ts','.tsx','.json'].map(ext=>base+ext), ...['index.js','index.jsx','index.ts','index.tsx'].map(n=>path.join(base,n))];
  return candidates.find(p=>fs.existsSync(p) && fs.statSync(p).isFile()) || null;
}
console.log(`Source files scanned: ${files.length}`);
console.log(`Page route imports in AppRouter: ${routeImports.length}`);
console.log(`Root provider imports detected: ${rootProviderImport}`);
console.log(`Unresolved route imports: ${unresolvedRoutes.length}`);
console.log(`Leaf route modules discovered: ${leafRouteFiles.length}`);
console.log(`Unmapped leaf route modules: ${unmapped.length}`);
console.log(`Unresolved local imports: ${localImportProblems.length}`);
console.log(`Mapped route modules missing Route export: ${routeExportProblems.length}`);
console.log(`Mapped route modules missing component metadata: ${routeComponentProblems.length}`);
console.log(`Router structure/duplicate-path problems: ${routerStructureProblems.length}`);
console.log(`Route path/metadata mismatches: ${routePathMetadataProblems.length}`);
if (unresolvedRoutes.length) console.log('Unresolved route files:', unresolvedRoutes.join(', '));
if (unmapped.length) console.log('Unmapped:', unmapped.map(f=>path.relative(process.cwd(),f)).join('\n'));
if (localImportProblems.length) console.log('Local import problems:', localImportProblems.join('\n'));
if (routeExportProblems.length) console.log('Route export problems:', routeExportProblems.map(f=>path.relative(process.cwd(),f)).join('\n'));
if (routeComponentProblems.length) console.log('Route component metadata problems:', routeComponentProblems.map(f=>path.relative(process.cwd(),f)).join('\n'));
if (routerStructureProblems.length) console.log('Router structure problems:', routerStructureProblems.join('\n'));
if (routePathMetadataProblems.length) console.log('Route path/metadata problems:', routePathMetadataProblems.join('\n'));
if (unresolvedRoutes.length || unmapped.length || localImportProblems.length || routeExportProblems.length || routeComponentProblems.length || routerStructureProblems.length || routePathMetadataProblems.length) process.exitCode=1;
