// Rebuilds ai-connectors/connector-filesystem/server/index.mjs: the open
// source Filesystem MCP server (@modelcontextprotocol/server-filesystem)
// and what it uses, bundled into one file that runs on the Node inside
// Studio's Electron (Node 20), so users need no Node or npx of their own.
//
//   node ai-connectors/connector-filesystem/tools/bundle-server.mjs [version]
//
// It installs the package and esbuild into a temporary folder, bundles, and
// writes the licences of every bundled package to server/THIRD_PARTY_NOTICES.txt.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const version = process.argv[2] || '2.6.0';
const pkg = '@modelcontextprotocol/server-filesystem';
const outDir = path.join(root, 'ai-connectors/connector-filesystem/server');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-server-'));

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
execFileSync(npm, ['init', '-y'], { cwd: work, stdio: 'ignore' });
execFileSync(npm, ['install', '--no-audit', '--no-fund', `${pkg}@${version}`, 'esbuild@0'], { cwd: work, stdio: 'inherit' });

const esbuild = await import(path.join(work, 'node_modules/esbuild/lib/main.js'));
const result = await esbuild.build({
  entryPoints: [path.join(work, 'node_modules', pkg, 'dist/index.js')],
  bundle: true,
  minify: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  // Node 20 has no util.getSystemErrorMessage; the shim adds it.
  alias: { util: path.join(here, 'util-shim.mjs') },
  banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" },
  legalComments: 'eof',
  metafile: true,
  outfile: path.join(outDir, 'index.mjs'),
});

const packages = new Set();
for (const input of Object.keys(result.metafile.inputs)) {
  const match = input.match(/node_modules\/((@[^/]+\/)?[^/]+)/);
  if (match) packages.add(match[1]);
}
let notices = `Third-party code bundled in server/index.mjs\n\nserver/index.mjs is ${pkg} ${version} and the packages it uses, bundled into one file with esbuild so it runs on Studio's own Node. Their licences follow.\n`;
for (const name of [...packages].sort()) {
  const dir = path.join(work, 'node_modules', name);
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const file = fs.readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f));
  notices += `\n\n==== ${name} ${manifest.version} (${manifest.license || 'see below'}) ====\n\n${file ? fs.readFileSync(path.join(dir, file), 'utf8').trim() : `(no licence file; licence field: ${manifest.license})`}`;
}
fs.writeFileSync(path.join(outDir, 'THIRD_PARTY_NOTICES.txt'), `${notices}\n`);
fs.rmSync(work, { recursive: true, force: true });
console.log(`Bundled ${pkg} ${version} (${packages.size} packages) into ${path.relative(root, outDir)}/index.mjs`);
