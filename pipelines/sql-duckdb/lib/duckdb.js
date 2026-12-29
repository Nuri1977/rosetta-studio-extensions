'use strict';
// Opens DuckDB with the engine that ships inside Rosetta Studio. Studio
// starts a step with STUDIO_NODE (its own Node) and STUDIO_NODE_PATH (the
// folders of its bundled packages), so require finds @duckdb/node-api there
// and this extension carries no native binary of its own.
const path = require('node:path');
const fs = require('node:fs');
const { StepError, field } = require('./env');

const loadDriver = (env = process.env) => {
  const folders = (env.STUDIO_NODE_PATH || '').split(path.delimiter).filter(Boolean);
  const attempts = [...folders.map((folder) => path.join(folder, '@duckdb', 'node-api')), '@duckdb/node-api'];
  for (const target of attempts) {
    try {
      return require(target); // eslint-disable-line global-require, import/no-dynamic-require
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  throw new StepError('The DuckDB engine was not found. Run this step from Rosetta Studio (it passes STUDIO_NODE_PATH), or install @duckdb/node-api where Node can find it.');
};

// database: a file path relative to the project folder (the runner's
// working folder), md:<name> for MotherDuck, or :memory:.
const resolveDatabase = (database, cwd = process.cwd()) => {
  if (!database) throw new StepError('Give a database: a .duckdb file, md:<name> or :memory:');
  if (database === ':memory:' || database.startsWith('md:')) return database;
  const file = path.resolve(cwd, database);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) throw new StepError(`${database} is a folder, not a DuckDB file`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
};

const open = async (database, env = process.env) => {
  const duckdb = loadDriver(env);
  const target = resolveDatabase(database);
  const options = {};
  if (target.startsWith('md:')) {
    const tokenVar = field('motherduck_token_env', env) || 'MOTHERDUCK_TOKEN';
    if (!env[tokenVar]) throw new StepError(`MotherDuck needs a token in the ${tokenVar} environment variable`);
    options.motherduck_token = env[tokenVar];
  }
  const instance = await duckdb.DuckDBInstance.create(target, options);
  const connection = await instance.connect();
  const close = () => {
    try { connection.closeSync(); } catch { /* already closed */ }
    try { instance.closeSync(); } catch { /* already closed */ }
  };
  return { connection, target, close };
};

module.exports = { loadDriver, resolveDatabase, open };
