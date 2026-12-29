// Builds the shared Inlet lists from each Inlet folder, so adding a source
// only adds files inside inlet/<folder>/:
//   - the Inlet entries of registry.json (category ingestion),
//   - the Inlet table in README.md, in inlet/README.md and in TESTING.md.
// Each entry comes from the folder's package.json (id, name, displayName,
// description, version, category, engines.rosettaStudio) and listing.json
// (the table text, and any registry field that differs from the defaults).
//
//   node scripts/lists.mjs          write the files
//   node scripts/lists.mjs --check  exit 1 if any of them is out of date
//
// After a pull request is merged, the Lists workflow runs this on main and
// commits the result, so a pull request leaves these files alone.
//
// The AI connectors work the same way, from ai-connectors/<folder>/: their
// entries of registry.json (category ai-connector) and their tables in
// README.md, ai-connectors/README.md and EVIDENCE.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REGISTRY_DEFAULTS = {
  tier: 'official',
  author: 'Rosetta Studio core team',
  repository: 'https://github.com/Nuri1977/rosetta-studio-extensions',
};
// listing.json fields that may replace a registry default or package.json value.
const REGISTRY_OVERRIDES = ['description', 'tier', 'author', 'repository'];
const TESTING_KEYS = ['how', 'realAccount', 'tester', 'evidence', 'notes'];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// Every Inlet folder with a package.json: the core first, then the sources by
// display name. Each is { folder, manifest, listing, problems }.
export function inletFolders(base = root) {
  const dir = path.join(base, 'inlet');
  const out = [];
  for (const folder of fs.readdirSync(dir)) {
    const manifestPath = path.join(dir, folder, 'package.json');
    if (!fs.existsSync(manifestPath)) continue;
    const manifest = readJson(manifestPath);
    const listingPath = path.join(dir, folder, 'listing.json');
    const problems = [];
    let listing = {};
    if (!fs.existsSync(listingPath)) problems.push('listing.json missing (copy one from another source)');
    else {
      listing = readJson(listingPath);
      if (!listing.readme) problems.push('listing.json needs "readme" (the README.md table text)');
      if (!listing.inletReadme) problems.push('listing.json needs "inletReadme" (the inlet/README.md table text)');
      if (!listing.testing || typeof listing.testing !== 'object') problems.push('listing.json needs "testing" (the TESTING.md table cells)');
      else if (!listing.testing.how || !listing.testing.realAccount) problems.push('listing.json "testing" needs "how" and "realAccount"');
      const extra = Object.keys(listing.registry || {}).filter((key) => !REGISTRY_OVERRIDES.includes(key));
      if (extra.length) problems.push(`listing.json "registry" may only set ${REGISTRY_OVERRIDES.join(', ')} (not ${extra.join(', ')})`);
      const text = JSON.stringify(listing);
      if (text.includes('|') || text.includes('\\n')) problems.push('listing.json text may not contain | or line breaks (it goes in a table)');
    }
    out.push({ folder, manifest, listing, problems });
  }
  const isCore = (item) => item.folder === 'core';
  return out.sort((a, b) => (isCore(b) - isCore(a))
    || String(a.manifest.displayName).localeCompare(String(b.manifest.displayName), 'en', { sensitivity: 'base', numeric: true })
    || a.folder.localeCompare(b.folder));
}

// Every AI connector folder with a package.json: the core first, then the
// connectors by display name, in the same shape. listing.json holds the table text: "readme" (what it adds) and
// "key" (the key or token it needs, or "no").
export function aiConnectorFolders(base = root) {
  const dir = path.join(base, 'ai-connectors');
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const folder of fs.readdirSync(dir)) {
    const manifestPath = path.join(dir, folder, 'package.json');
    if (!fs.existsSync(manifestPath)) continue;
    const listingPath = path.join(dir, folder, 'listing.json');
    const problems = [];
    let listing = {};
    if (!fs.existsSync(listingPath)) problems.push('listing.json missing (copy one from another connector)');
    else {
      listing = readJson(listingPath);
      if (!listing.readme) problems.push('listing.json needs "readme" (the README.md table text)');
      if (!listing.key) problems.push('listing.json needs "key" (the key or token it needs, or "no")');
      const extra = Object.keys(listing.registry || {}).filter((key) => !REGISTRY_OVERRIDES.includes(key));
      if (extra.length) problems.push(`listing.json "registry" may only set ${REGISTRY_OVERRIDES.join(', ')} (not ${extra.join(', ')})`);
      const text = JSON.stringify(listing);
      if (text.includes('|') || text.includes('\\n')) problems.push('listing.json text may not contain | or line breaks (it goes in a table)');
    }
    const evidenceDir = path.join(dir, folder, 'evidence');
    const evidence = fs.existsSync(evidenceDir) ? fs.readdirSync(evidenceDir).filter((file) => file.endsWith('.png')).sort() : [];
    out.push({ parent: 'ai-connectors', folder, manifest: readJson(manifestPath), listing, evidence, problems });
  }
  const isCore = (item) => item.folder === 'core';
  return out.sort((a, b) => (isCore(b) - isCore(a))
    || String(a.manifest.displayName).localeCompare(String(b.manifest.displayName), 'en', { sensitivity: 'base', numeric: true })
    || a.folder.localeCompare(b.folder));
}

function registryEntry({ parent = 'inlet', folder, manifest, listing }) {
  const id = `${manifest.publisher}.${manifest.name}`;
  const own = listing.registry || {};
  return {
    id,
    name: manifest.name,
    displayName: manifest.displayName,
    description: own.description || manifest.description,
    version: manifest.version,
    tier: own.tier || REGISTRY_DEFAULTS.tier,
    category: manifest.category,
    path: `${parent}/${folder}`,
    download: `dist/${id}-${manifest.version}.zip`,
    studio: manifest.engines && manifest.engines.rosettaStudio,
    author: own.author || REGISTRY_DEFAULTS.author,
    repository: own.repository || REGISTRY_DEFAULTS.repository,
  };
}

// The list with the entries of one category replaced by the built ones, in the
// same place (at the end when there were none).
function replaceEntries(list, category, parent, built) {
  const isOurs = (entry) => entry.category === category || String(entry.path || '').startsWith(`${parent}/`);
  let at = list.findIndex(isOurs);
  const others = list.filter((entry) => !isOurs(entry));
  if (at < 0) at = others.length;
  else at = list.slice(0, at).filter((entry) => !isOurs(entry)).length;
  return [...others.slice(0, at), ...built, ...others.slice(at)];
}

// Every pipeline extension folder with a package.json (pipelines/<name>),
// by display name, in the same shape. listing.json holds "readme" (the
// README.md table text) and "testing" (the TESTING.md cells, as for Inlet).
export function pipelineFolders(base = root) {
  const dir = path.join(base, 'pipelines');
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const folder of fs.readdirSync(dir)) {
    const manifestPath = path.join(dir, folder, 'package.json');
    if (!fs.existsSync(manifestPath)) continue;
    const manifest = readJson(manifestPath);
    const listingPath = path.join(dir, folder, 'listing.json');
    const problems = [];
    let listing = {};
    if (!fs.existsSync(listingPath)) problems.push('listing.json missing (copy one from another pipeline extension)');
    else {
      listing = readJson(listingPath);
      if (!listing.readme) problems.push('listing.json needs "readme" (the README.md table text)');
      if (!listing.testing || !listing.testing.how || !listing.testing.realAccount) problems.push('listing.json needs "testing" with "how" and "realAccount"');
      const text = JSON.stringify(listing);
      if (text.includes('|') || text.includes('\\n')) problems.push('listing.json text may not contain | or line breaks (it goes in a table)');
    }
    if (manifest.category !== 'pipeline') problems.push('package.json category must be "pipeline"');
    if (!manifest.pipelinePlugins || !fs.existsSync(path.join(dir, folder, manifest.pipelinePlugins))) problems.push('package.json "pipelinePlugins" must name the steps file');
    out.push({ parent: 'pipelines', folder, manifest, listing, problems });
  }
  return out.sort((a, b) => String(a.manifest.displayName).localeCompare(String(b.manifest.displayName), 'en', { sensitivity: 'base', numeric: true }) || a.folder.localeCompare(b.folder));
}

// registry.json as it should be: the committed file with its Inlet, AI
// connector and pipeline entries replaced by ones built from the folders.
export function buildRegistry(base = root) {
  const registry = readJson(path.join(base, 'registry.json'));
  const inlet = replaceEntries(registry.extensions || [], 'ingestion', 'inlet', inletFolders(base).map(registryEntry));
  const ai = replaceEntries(inlet, 'ai-connector', 'ai-connectors', aiConnectorFolders(base).map(registryEntry));
  registry.extensions = replaceEntries(ai, 'pipeline', 'pipelines', pipelineFolders(base).map(registryEntry));
  return registry;
}

const row = (cells) => `|${cells.map((cell) => (cell ? ` ${cell} ` : ' ')).join('|')}|`;

const INLET_TABLES = {
  'README.md': {
    header: ['Extension', 'Id', 'Tier', 'Adds'],
    row: (item, entry) => [`[${entry.displayName}](inlet/${item.folder})`, `\`${entry.id}\``, entry.tier, item.listing.readme],
  },
  'inlet/README.md': {
    header: ['Extension', 'Id', 'Folder', 'What it is'],
    row: (item, entry) => [`[${entry.displayName}](${item.folder})`, `\`${entry.id}\``, `\`inlet/${item.folder}\``, item.listing.inletReadme],
  },
  'TESTING.md': {
    header: ['Name', 'Folder', 'How tested so far', 'Real account', 'Tester', 'Evidence', 'Notes'],
    row: (item, entry) => [`[${entry.displayName}](inlet/${item.folder})`, `\`inlet/${item.folder}\``, ...TESTING_KEYS.map((key) => (item.listing.testing || {})[key] || '')],
  },
};
const EVIDENCE_TEXT = (item, base) => item.evidence
  .map((file) => `[${file.replace(/^\d+-|\.png$/g, '').replace(/-/g, ' ')}](${base}${item.folder}/evidence/${file})`).join(', ');
const AI_TABLES = {
  'README.md': {
    header: ['Extension', 'Id', 'Tier', 'Adds'],
    row: (item, entry) => [`[${entry.displayName}](ai-connectors/${item.folder})`, `\`${entry.id}\``, entry.tier, item.listing.readme],
  },
  'ai-connectors/README.md': {
    header: ['Extension', 'Folder', 'Needs a key'],
    row: (item, entry) => [`[${entry.displayName}](${item.folder})`, `\`ai-connectors/${item.folder}\``, item.listing.key],
  },
  'EVIDENCE.md': {
    header: ['AI connector', 'Screenshots'],
    row: (item, entry) => [`[${entry.displayName}](ai-connectors/${item.folder})`, EVIDENCE_TEXT(item, 'ai-connectors/') || 'none'],
  },
};
const START = '<!-- inlet-list start: built by `npm run lists` from each inlet/<folder>/listing.json; edit those, not this table -->';
const END = '<!-- inlet-list end -->';
const AI_START = '<!-- ai-connector-list start: built by `npm run lists` from each ai-connectors/<folder>; edit those, not this table -->';
const AI_END = '<!-- ai-connector-list end -->';

// { 'registry.json': text, 'README.md': text, ... } as they should be.
export function buildFiles(base = root) {
  const files = { 'registry.json': `${JSON.stringify(buildRegistry(base), null, 2)}\n` };
  const fill = (tables, items, START, END) => Object.entries(tables).forEach(([file, table]) => {
    const text = files[file] ?? fs.readFileSync(path.join(base, file), 'utf8');
    const start = text.indexOf(START);
    const end = text.indexOf(END);
    if (start < 0 || end < start) throw new Error(`${file}: the ${START} … ${END} markers are missing`);
    const lines = [row(table.header), row(table.header.map(() => '---')).replace(/ /g, ''), ...items.map((item) => row(table.row(item, registryEntry(item))))];
    files[file] = `${text.slice(0, start)}${START}\n${lines.join('\n')}\n${text.slice(end)}`;
  });
  fill(INLET_TABLES, inletFolders(base), START, END);
  fill(AI_TABLES, aiConnectorFolders(base), AI_START, AI_END);
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const problems = [...inletFolders(), ...aiConnectorFolders(), ...pipelineFolders()]
    .flatMap((item) => item.problems.map((text) => `${item.parent || 'inlet'}/${item.folder}: ${text}`));
  if (problems.length) {
    console.error(problems.map((line) => `- ${line}`).join('\n'));
    process.exit(1);
  }
  const stale = [];
  for (const [file, text] of Object.entries(buildFiles())) {
    const target = path.join(root, file);
    if (fs.readFileSync(target, 'utf8') === text) continue;
    stale.push(file);
    if (!check) fs.writeFileSync(target, text);
  }
  if (check && stale.length) {
    console.error(`Out of date: ${stale.join(', ')} (run npm run lists)`);
    process.exit(1);
  }
  console.log(stale.length ? `Updated ${stale.join(', ')}` : 'The lists are up to date');
}
