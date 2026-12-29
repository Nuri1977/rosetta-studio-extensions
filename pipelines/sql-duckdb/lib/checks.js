'use strict';
// Each check is one query that returns a single row: failing (the number of
// rows that break the check, 0 when it passes) and a short detail.
const { tableName, columnName, literal } = require('./sql');

const whereAnd = (where) => (where ? ` AND (${where})` : '');
const whereOnly = (where) => (where ? ` WHERE (${where})` : '');

const buildCheck = (params) => {
  const { check, table, column, where } = params;
  switch (check) {
    case 'row_count': {
      const min = Number(params.minRows ?? 1);
      return {
        describe: `${table} has at least ${min} rows`,
        sql: `SELECT CASE WHEN count(*) >= ${min} THEN 0 ELSE 1 END AS failing, count(*)::VARCHAR || ' rows' AS detail FROM ${tableName(table)}${whereOnly(where)}`,
      };
    }
    case 'not_null':
      return {
        describe: `${table}.${column} has no nulls`,
        sql: `SELECT count(*) AS failing, count(*)::VARCHAR || ' null values' AS detail FROM ${tableName(table)} WHERE ${columnName(column)} IS NULL${whereAnd(where)}`,
      };
    case 'unique':
      return {
        describe: `${table}.${column} values are unique`,
        sql: `SELECT count(*) AS failing, count(*)::VARCHAR || ' values appear more than once' AS detail FROM (SELECT ${columnName(column)} FROM ${tableName(table)} WHERE ${columnName(column)} IS NOT NULL${whereAnd(where)} GROUP BY 1 HAVING count(*) > 1)`,
      };
    case 'accepted_values': {
      const values = params.values || [];
      if (!values.length) throw new Error('Give the accepted values');
      return {
        describe: `${table}.${column} is one of ${values.join(', ')}`,
        sql: `SELECT count(*) AS failing, count(*)::VARCHAR || ' rows with other values' AS detail FROM ${tableName(table)} WHERE ${columnName(column)} IS NOT NULL AND ${columnName(column)}::VARCHAR NOT IN (${values.map(literal).join(', ')})${whereAnd(where)}`,
      };
    }
    case 'freshness': {
      const hours = Number(params.maxAgeHours ?? 24);
      return {
        describe: `newest ${table}.${column} is less than ${hours} hours old`,
        sql: `SELECT CASE WHEN max(${columnName(column)}) IS NOT NULL AND max(${columnName(column)})::TIMESTAMP >= now()::TIMESTAMP - INTERVAL ${hours} HOUR THEN 0 ELSE 1 END AS failing, 'newest ' || coalesce(max(${columnName(column)})::VARCHAR, 'none') AS detail FROM ${tableName(table)}${whereOnly(where)}`,
      };
    }
    case 'custom_sql':
      if (!params.sql) throw new Error('Give the query that must return no rows');
      return {
        describe: 'query returns no rows',
        sql: `SELECT count(*) AS failing, count(*)::VARCHAR || ' rows returned' AS detail FROM (${params.sql.trim().replace(/;\s*$/, '')})`,
      };
    default:
      throw new Error(`Unknown check "${check}"`);
  }
};

module.exports = { buildCheck };
