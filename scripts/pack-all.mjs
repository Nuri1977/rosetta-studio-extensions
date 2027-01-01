// Packs every extension listed in registry.json (extensions/<name> and
// inlet/<name>, the Inlet ones as scripts/lists.mjs builds them from inlet/) into one folder, the same way `npm run pack` does, and
// checks that each zip is there. The release workflow attaches the folder's
// zips to a GitHub release.
//
// Zips in the folder are named by category, after the publisher:
//   rosetta-studio.database.<name>-<version>.zip   (extensions/<name>)
//   rosetta-studio.ai.<name>-<version>.zip         (ai-connectors/<name>; the core is ai.core)
//   rosetta-studio.inlet.<name>-<version>.zip      (inlet/source-<name>; Rosetta Inlet is inlet.core)
// Only the file name changes: each extension's id inside its package.json
// stays the same, and dist/ (which registry.json points to) keeps its names.
//
// With --bundle-inlet, the Inlet source zips go into one download,
// rosetta-studio.inlet.all-sources-<version>.zip (version from the root
// package.json), so a release stays well under GitHub's limit of 1,000 files
// per release. Rosetta Inlet itself stays its own zip. Studio installs one
// extension per zip, so people unzip the bundle and install the sources they
// want from it.
//
//   node scripts/pack-all.mjs [folder] [--bundle-inlet]     (default folder: release-zips)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, buildRegistry } from './lists.mjs';
import { writeZip } from './zip.mjs';

// GitHub allows up to 1,000 files on one release; stay well below it.
const RELEASE_FILE_LIMIT = 900;
const args = process.argv.slice(2);
const bundleInlet = args.includes('--bundle-inlet');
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

// The release file name of an entry, by category.
const releaseName = (entry) => {
  const publisher = entry.id.split('.')[0];
  const [folder, sub] = entry.path.split('/');
  let category;
  let short;
  if (folder === 'extensions') [category, short] = ['database', sub];
  else if (folder === 'ai-connectors') [category, short] = ['ai', sub];
  else if (folder === 'inlet') [category, short] = ['inlet', sub === 'core' ? 'core' : sub.replace(/^source-/, '')];
  else throw new Error(`No release category for ${entry.path}`);
  return `${publisher}.${category}.${short}-${entry.version}.zip`;
};
const renamed = new Set();
for (const entry of entries) {
  const name = releaseName(entry);
  if (renamed.has(name)) {
    console.error(`Two extensions would both be ${name}`);
    process.exit(1);
  }
  renamed.add(name);
  fs.renameSync(path.join(out, path.basename(entry.download)), path.join(out, name));
}

let bundled = 0;
if (bundleInlet) {
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (!version) {
    console.error('The root package.json has no "version" (release-please sets it)');
    process.exit(1);
  }
  const sources = entries.filter((e) => e.path.startsWith('inlet/') && e.path !== 'inlet/core');
  const names = sources.map(releaseName).sort();
  const readme = [
    `Rosetta Inlet sources, release ${version}: ${names.length} install zips.`,
    '',
    'Unzip this file, then in Rosetta Studio go to Settings > Extensions >',
    'Install from file and pick the zip of each source you want.',
    'Install Rosetta Inlet (rosetta-studio.inlet.core-<version>.zip, a separate',
    'download on the release) and switch it on first.',
    '',
  ].join('\n');
  writeZip(
    path.join(out, `rosetta-studio.inlet.all-sources-${version}.zip`),
    [{ name: 'README.txt', data: Buffer.from(readme) }, ...names.map((n) => ({ name: n, data: fs.readFileSync(path.join(out, n)) }))],
    { store: true },
  );
  for (const n of names) fs.rmSync(path.join(out, n));
  bundled = names.length;
}

const zips = fs.readdirSync(out).filter((f) => f.endsWith('.zip'));
if (zips.length > RELEASE_FILE_LIMIT) {
  console.error(`${zips.length} zips is too many for one GitHub release (keep it under ${RELEASE_FILE_LIMIT}); run with --bundle-inlet`);
  if (bundleInlet) process.exit(1);
}
console.log(`${zips.length} zips for ${entries.length} extensions in ${path.relative(root, out)}/${bundled ? ` (${bundled} Inlet sources in one bundle)` : ''}`);
