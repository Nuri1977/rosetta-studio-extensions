'use strict';
// duckdb.check@v1: runs one data check and fails the step (or only warns).
const { field, listField, numberField, StepError, runStep } = require('../../lib/env');
const { open } = require('../../lib/duckdb');
const { buildCheck } = require('../../lib/checks');

runStep('duckdb.check', async () => {
  const params = {
    check: field('check') || 'row_count',
    table: field('table'),
    column: field('column'),
    where: field('where'),
    minRows: numberField('min_rows', 1),
    maxAgeHours: numberField('max_age_hours', 24),
    values: listField('values'),
    sql: field('sql'),
  };
  let built;
  try {
    built = buildCheck(params);
  } catch (error) {
    throw new StepError(error.message);
  }
  const onFail = field('on_fail') || 'fail';
  const db = await open(field('database'));
  try {
    const reader = await db.connection.runAndReadAll(built.sql);
    const [row] = reader.getRowObjectsJson();
    const failing = Number(row.failing);
    if (failing === 0) {
      console.log(`duckdb.check: PASS ${built.describe} (${row.detail})`);
      return;
    }
    const message = `${built.describe}: ${row.detail}`;
    if (onFail === 'warn') console.log(`duckdb.check: WARN ${message}`);
    else throw new StepError(`FAIL ${message}`);
  } finally {
    db.close();
  }
});
