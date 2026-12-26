// Rebuilds ../vendor/server.js and ../vendor/LICENSES.md from the versions
// pinned in package.json:
//   npm ci --prefix .build && node .build/build.mjs
// target node20: Studio's Electron 31 runs Node 20. The Filesystem server's
// 2.x releases need Node 24, so 1.0.0 is the newest that Studio can run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const vendor = path.join(here, '..', 'vendor');
const modules = path.join(here, 'node_modules');
const readManifest = (folder) => JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8'));
const { version } = readManifest(path.join(modules, '@modelcontextprotocol/server-filesystem'));

const result = await build({
  absWorkingDir: here,
  entryPoints: ['entry.js'],
  outfile: path.join(vendor, 'server.js'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  minify: true,
  metafile: true,
  legalComments: 'eof',
  logLevel: 'info',
  // Only used to see whether the package's own file was started; it was not.
  define: { 'import.meta.url': '"file:///bundled"' },
  banner: {
    js: `// @modelcontextprotocol/server-filesystem ${version}, read-only tools, bundled for the Rosetta Studio Local files extension. Rebuilt by .build/build.mjs; do not edit.`,
  },
  plugins: [{
    // The package reads its version from its package.json, which is not there.
    name: 'server-version',
    setup: (b) => b.onLoad({ filter: /server-filesystem[\\/]dist[\\/]version\.js$/ }, () => ({
      contents: `export const SERVER_VERSION = ${JSON.stringify(version)};`,
    })),
  }],
});

// The license text of every package that is in the bundle.
const packages = new Map();
for (const input of Object.keys(result.metafile.inputs)) {
  const match = /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(input.replace(/^[a-z-]+:/, ''));
  if (match) packages.set(path.resolve(here, match[1]), null);
}
const sections = [...packages.keys()].sort().map((folder) => {
  const manifest = readManifest(folder);
  const file = fs.readdirSync(folder).find((name) => /^licen[cs]e/i.test(name));
  const text = file
    ? fs.readFileSync(path.join(folder, file), 'utf8').trim()
    : 'The package has no license file. The MCP project states its license in https://github.com/modelcontextprotocol/servers/blob/main/LICENSE (MIT, moving to Apache-2.0).';
  return `## ${manifest.name} ${manifest.version}\n\nLicense: ${manifest.license}\n\n\`\`\`\n${text}\n\`\`\`\n`;
});
fs.writeFileSync(path.join(vendor, 'LICENSES.md'), `# Packages bundled in server.js\n\n${sections.join('\n')}`);
