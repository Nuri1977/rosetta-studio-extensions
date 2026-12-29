'use strict';
// duckdb.sql@v1: runs SQL on a DuckDB file or MotherDuck, statement by
// statement, and can save the last query's result to a file.
const fs = require('node:fs');
const path = require('node:path');
const { field, StepError, runStep } = require('../../lib/env');
const { open } = require('../../lib/duckdb');
const { splitStatements, outputFormat, literal } = require('../../lib/sql');

const PREVIEW_ROWS = 20;

const preview = (reader) => {
  const columns = reader.columnNames();
  const rows = reader.getRowsJson().slice(0, PREVIEW_ROWS);
  if (!columns.length) return;
  console.log(columns.join(' | '));
  for (const row of rows) console.log(row.map((v) => (v === null ? 'NULL' : typeof v === 'object' ? JSON.stringify(v) : String(v))).join(' | '));
  if (reader.currentRowCount > PREVIEW_ROWS) console.log(`... ${reader.currentRowCount - PREVIEW_ROWS} more rows`);
};

runStep('duckdb.sql', async () => {
  const sqlFile = field('sql_file');
  const inline = field('sql');
  if (Boolean(sqlFile) === Boolean(inline)) throw new StepError('Give a SQL file or SQL, not both');
  let script = inline;
  if (sqlFile) {
    const file = path.resolve(sqlFile);
    if (!fs.existsSync(file)) throw new StepError(`No SQL file at ${sqlFile}`);
    script = fs.readFileSync(file, 'utf8');
  }
  const statements = splitStatements(script);
  if (!statements.length) throw new StepError('The SQL has no statements');
  const output = field('output');
  const format = output ? outputFormat(output) : null;

  const db = await open(field('database'));
  console.log(`duckdb.sql: ${statements.length} statement(s) on ${db.target}`);
  try {
    for (let i = 0; i < statements.length; i += 1) {
      const text = statements[i];
      const last = i === statements.length - 1;
      const started = Date.now();
      const firstLine = text.split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('--')) || text;
      console.log(`-- [${i + 1}/${statements.length}] ${firstLine.slice(0, 120)}`);
      if (last && output) {
        const target = path.resolve(output);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        const result = await db.connection.run(`COPY (${text}) TO ${literal(target)} (FORMAT ${format})`);
        console.log(`   saved ${result.rowsChanged} rows to ${output} (${Date.now() - started} ms)`);
      } else {
        const reader = await db.connection.runAndReadAll(text);
        if (last) preview(reader);
        else console.log(`   ok (${Date.now() - started} ms)`);
      }
    }
  } finally {
    db.close();
  }
  console.log('duckdb.sql: done');
});
