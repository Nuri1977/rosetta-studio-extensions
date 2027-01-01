// Packs every extension listed in registry.json (extensions/<name> and
// inlet/<name>, the Inlet ones as scripts/lists.mjs builds them from inlet/) into one folder, the same way `npm run pack` does, and
// checks that each zip is there. The release workflow attaches the folder's
// zips to a GitHub release.
//
// With --split-inlet, every extension keeps its own zip, and the Inlet source
// zips move into inlet-part-1/, inlet-part-2/, ... (as few folders as fit, in
// name order), so the main release and each extra Inlet release stay well
// under GitHub's limit of 1,000 files per release. Rosetta Inlet itself stays
// in the main folder.
//
//   node scripts/pack-all.mjs [folder] [--split-inlet]     (default folder: release-zips)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, buildRegistry } from './lists.mjs';

// GitHub allows up to 1,000 files on one release; stay well below it.
const RELEASE_FILE_LIMIT = 900;
const args = process.argv.slice(2);
const splitInlet = args.includes('--split-inlet');
const out = path.resolve(root, args.find((a) => !a.startsWith('--')) || 'release-zips');
const registry = buildRegistry();
const entries = registry.extensions;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const problems = [];
for (const entry of entries) {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'pack.mjs'), entry.path], {
    cwd: root,
    env: { ...process.env, PACK_OUT_DIR: out },
    encoding: 'utf8',
  });
  if (result.status !== 0) problems.push(`${entry.id}: ${(result.stderr || result.stdout).trim()}`);
  else if (!fs.existsSync(path.join(out, path.basename(entry.download)))) problems.push(`${entry.id}: ${path.basename(entry.download)} was not made`);
}
if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}

const parts = [];
if (splitInlet) {
  const names = entries
    .filter((e) => e.path.startsWith('inlet/') && e.path !== 'inlet/core')
    .map((e) => path.basename(e.download))
    .sort();
  const count = Math.ceil(names.length / RELEASE_FILE_LIMIT);
  const size = Math.ceil(names.length / count);
  for (let i = 0; i < count; i += 1) {
    const folder = path.join(out, `inlet-part-${i + 1}`);
    fs.mkdirSync(folder);
    const chunk = names.slice(i * size, (i + 1) * size);
    for (const n of chunk) fs.renameSync(path.join(out, n), path.join(folder, n));
    parts.push(chunk.length);
  }
}

const zips = fs.readdirSync(out).filter((f) => f.endsWith('.zip'));
if (zips.length > RELEASE_FILE_LIMIT) {
  console.error(`${zips.length} zips is too many for one GitHub release (keep it under ${RELEASE_FILE_LIMIT}); run with --split-inlet`);
  if (splitInlet) process.exit(1);
}
console.log(`${zips.length} zips in ${path.relative(root, out)}/${parts.length ? `, and the Inlet sources in ${parts.length} more folders (${parts.join(' + ')} zips)` : ''}`);
