// Runs `node --test` in every extension that has a tests/ folder
// (extensions/<name>, inlet/<name>, ai-connectors/<name> and pipelines/<name>),
// then the repo's own script tests (scripts/tests).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failed = false;
// Database extensions in extensions/, Inlet extensions in inlet/, AI
// connectors in ai-connectors/, pipeline extensions in pipelines/.
for (const parent of ['extensions', 'inlet', 'ai-connectors', 'pipelines']) {
  const dir = path.join(root, parent);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    const tests = path.join(dir, name, 'tests');
    if (!fs.existsSync(tests)) continue;
    console.log(`\n# ${parent === 'extensions' ? name : `${parent}/${name}`}`);
    const result = spawnSync(process.execPath, ['--test'], {
      cwd: path.join(dir, name),
      stdio: 'inherit',
    });
    if (result.status !== 0) failed = true;
  }
}
const scriptTests = path.join(root, 'scripts', 'tests');
if (fs.existsSync(scriptTests)) {
  console.log('\n# scripts');
  const files = fs.readdirSync(scriptTests).filter((f) => f.endsWith('.test.mjs')).map((f) => path.join(scriptTests, f));
  const result = spawnSync(process.execPath, ['--test', ...files], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
