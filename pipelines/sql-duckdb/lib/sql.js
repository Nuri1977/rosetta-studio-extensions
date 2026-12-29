'use strict';
// Splits a SQL script into statements on semicolons outside quotes,
// identifiers, comments and dollar-quoted strings, so each one can be run
// and logged on its own and the last one can be saved to a file.

const splitStatements = (script) => {
  const out = [];
  let current = '';
  let i = 0;
  const push = () => {
    const text = current.trim();
    if (text && text.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, '').trim()) out.push(text);
    current = '';
  };
  while (i < script.length) {
    const ch = script[i];
    const next = script[i + 1];
    if (ch === '-' && next === '-') {
      const end = script.indexOf('\n', i);
      const stop = end < 0 ? script.length : end;
      current += script.slice(i, stop);
      i = stop;
    } else if (ch === '/' && next === '*') {
      const end = script.indexOf('*/', i + 2);
      const stop = end < 0 ? script.length : end + 2;
      current += script.slice(i, stop);
      i = stop;
    } else if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < script.length) {
        if (script[j] === ch && script[j + 1] === ch) j += 2;
        else if (script[j] === ch) break;
        else j += 1;
      }
      current += script.slice(i, j + 1);
      i = j + 1;
    } else if (ch === '$' && /^\$[A-Za-z_]*\$/.test(script.slice(i))) {
      const tag = script.slice(i).match(/^\$[A-Za-z_]*\$/)[0];
      const end = script.indexOf(tag, i + tag.length);
      const stop = end < 0 ? script.length : end + tag.length;
      current += script.slice(i, stop);
      i = stop;
    } else if (ch === ';') {
      push();
      i += 1;
    } else {
      current += ch;
      i += 1;
    }
  }
  push();
  return out;
};

// A SQL string literal.
const literal = (value) => `'${String(value).replace(/'/g, "''")}'`;

// A table name as typed (schema.table or table), each part quoted.
const tableName = (name) => {
  if (!name || !/^[A-Za-z_][\w$]*(\.[A-Za-z_][\w$]*){0,2}$/.test(name.trim())) {
    throw new Error(`"${name}" is not a table name (use table or schema.table)`);
  }
  return name.trim().split('.').map((part) => `"${part}"`).join('.');
};

const columnName = (name) => {
  if (!name || !/^[A-Za-z_][\w$]*$/.test(name.trim())) throw new Error(`"${name}" is not a column name`);
  return `"${name.trim()}"`;
};

// The COPY format for an output file, from its extension.
const outputFormat = (file) => {
  const lower = String(file).toLowerCase();
  if (lower.endsWith('.parquet')) return 'PARQUET';
  if (lower.endsWith('.csv')) return 'CSV, HEADER';
  if (lower.endsWith('.json') || lower.endsWith('.ndjson')) return 'JSON';
  throw new Error(`Save the result to a .csv, .parquet or .json file, not ${file}`);
};

module.exports = { splitStatements, literal, tableName, columnName, outputFormat };
