/* =========================================
   KUI - Build Artifact Verification
   Guards against the "silent broken build" class of failures:
   empty type declarations, leaked demo assets, missing files.
   ========================================= */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');

const failures = [];
const checks = [];

function check(name, fn) {
  try {
    fn();
    checks.push({ name, ok: true });
  } catch (error) {
    checks.push({ name, ok: false, message: error.message });
    failures.push(`${name}: ${error.message}`);
  }
}

function read(relativePath) {
  return readFileSync(join(dist, relativePath), 'utf8');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertNonEmpty(relativePath, minBytes) {
  const file = join(dist, relativePath);
  assert(statSync(file).isFile(), `${relativePath} is not a file`);
  const size = statSync(file).size;
  assert(size >= minBytes, `${relativePath} is only ${size} bytes (expected >= ${minBytes})`);
}

// 1. Core artifacts exist and are non-trivial
check('kui.js emitted', () => assertNonEmpty('kui.js', 200));
check('kui.css emitted', () => assertNonEmpty('kui.css', 1000));
check('kui.d.ts emitted', () => assertNonEmpty('kui.d.ts', 20));
check('index.d.ts emitted', () => assertNonEmpty('index.d.ts', 50));
check('Button.d.ts emitted', () => assertNonEmpty('components/Button/Button.d.ts', 100));

// 2. Public types are actually exported (the original defect: `export {}`)
check('public types exported', () => {
  const types = read('index.d.ts');
  assert(types.includes('ButtonProps'), 'index.d.ts does not export ButtonProps');
  assert(types.includes('Button'), 'index.d.ts does not export Button');
});

// 3. React must stay external (peer dependency, never bundled)
check('react stays external', () => {
  const js = read('kui.js');
  assert(js.includes('from "react"'), 'kui.js does not import react');
  assert(!js.includes('createElement("button", { type: "button" })') && js.length < 50_000,
    'kui.js looks like it bundled React');
});

// 4. No demo/playground leakage into the published package
check('no demo declarations leaked', () => {
  for (const leaked of ['App.d.ts', 'main.d.ts']) {
    try {
      statSync(join(dist, leaked));
      throw new Error(`${leaked} leaked into dist`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
});

// 5. No static demo assets copied from public/
check('no public assets copied', () => {
  const svgs = readdirSync(dist).filter((name) => name.endsWith('.svg'));
  assert(svgs.length === 0, `unexpected static assets: ${svgs.join(', ')}`);
});

// 6. Report
const width = Math.max(...checks.map((c) => c.name.length));
for (const { name, ok, message } of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(width)}${ok ? '' : `  -> ${message}`}`);
}

if (failures.length > 0) {
  console.error(`\nArtifact verification failed (${failures.length}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`\nArtifact verification passed (${checks.length} checks) - dist is publishable.`);
