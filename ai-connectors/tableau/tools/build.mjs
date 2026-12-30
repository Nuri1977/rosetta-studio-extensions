// Makes server/ from Tableau's official npm package, which is one file already,
// and collects the licenses of what is inside it. In an empty folder:
//   npm init -y && npm i --ignore-scripts @tableau/mcp-server@8.2.4
//   node <this file> <ai-connectors/tableau/server> [another folder with node_modules]
// The second folder is for packages that are inside the file but that npm does
// not install with it: install the ones this script names there.
import fs from 'node:fs';
import path from 'node:path';

const [out, more = '.'] = process.argv.slice(2);
const own = 'node_modules/@tableau/mcp-server';
fs.writeFileSync(path.join(out, 'index.cjs'), fs.readFileSync(`${own}/build/index.js`, 'utf8').replace(/^#!.*\n/, '').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n'));
fs.copyFileSync(`${own}/build/features.json`, path.join(out, 'features.json'));

const { sources } = JSON.parse(fs.readFileSync(`${own}/build/index.js.map`, 'utf8'));
const names = new Set(sources.filter((file) => file.includes('node_modules/')).map((file) => {
  const parts = file.split('node_modules/').pop().split('/');
  return parts[0].startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}));
const folders = [own + '/node_modules', 'node_modules', path.join(more, 'node_modules')];
const text = ['@tableau/mcp-server', ...[...names].sort()].map((name) => {
  const folder = folders.map((one) => path.join(one, name)).find((one) => fs.existsSync(path.join(one, 'package.json')));
  if (!folder) { console.log(`no license found: ${name}`); return `${name}\n\n(not published on its own)\n`; }
  const { version, license } = JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8'));
  const file = fs.readdirSync(folder).find((one) => /^(licen[sc]e|copying)/i.test(one));
  return `${name} ${version} (${typeof license === 'string' ? license : '?'})\n\n${file ? fs.readFileSync(path.join(folder, file), 'utf8').trim() : '(no license file in the package)'}\n`;
});
fs.writeFileSync(path.join(out, 'THIRD_PARTY_LICENSES.txt'), text.join(`\n${'-'.repeat(70)}\n\n`));
console.log(text.length, 'packages;', [...new Set(text.map((one) => (/\((.+)\)$/.exec(one.split('\n')[0]) || [])[1]))].join(', '));
