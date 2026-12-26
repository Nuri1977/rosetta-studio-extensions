'use strict';
// Recorded Baserow REST API for the tests, written by hand in the shape of
// Baserow's API reference (api.baserow.io/api/redoc); NOT captured from a real
// workspace. Every name in it is made up.
//
// Database token (Authorization: Token <token>) on https://api.baserow.io/api.
// All tables and a table's fields answer a plain list; rows answer
// { count, next, previous, results } and take page, size and user_field_names.
// Errors are { error, detail }; one 429.

const ORIGIN = 'https://api.baserow.io';
const KEY = 'baserow_recorded_token';

const createBaserowApi = () => {
  let calls = 0;
  const tables = [{ id: 11, name: 'Customers', order: 1, database_id: 5 }, { id: 12, name: 'Orders', order: 2, database_id: 5 }, { id: 99, name: 'Other', order: 1, database_id: 6 }];
  const fields = { 11: [{ id: 101, table_id: 11, name: 'Name', order: 0, type: 'text', primary: true, read_only: false }, { id: 102, table_id: 11, name: 'Tier', order: 1, type: 'single_select', primary: false, read_only: false }], 12: [{ id: 201, table_id: 12, name: 'Total', order: 0, type: 'number', primary: true, read_only: false }], 99: [] };
  const rows = { 11: [], 12: [{ id: 1, order: '1.00000000000000000000', Total: '12.50' }], 99: [{ id: 1, order: '1.00000000000000000000' }] };
  const addCustomer = (k) => rows[11].push({ id: k + 1, order: `${k + 1}.00000000000000000000`, Name: `Customer ${k}`, Tier: k % 3 ? null : { id: 3, value: 'Gold', color: 'yellow' } });
  for (let k = 0; k < 450; k += 1) addCustomer(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { error: 'ERROR_TOKEN_DOES_NOT_EXIST', detail: 'The token does not exist.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'ERROR_REQUEST_LIMIT', detail: 'Too many requests.' } };
    if (req.path === '/api/database/tokens/check/') return { json: { token: 'OK' } };
    if (req.path === '/api/database/tables/all-tables/') return { json: tables };
    let m = req.path.match(/^\/api\/database\/fields\/table\/(\d+)\/$/);
    if (m && fields[m[1]]) return { json: fields[m[1]] };
    m = req.path.match(/^\/api\/database\/rows\/table\/(\d+)\/$/);
    if (m && rows[m[1]]) {
      if (req.query.get('user_field_names') !== 'true') return { status: 400, json: { error: 'TEST', detail: 'expected user_field_names' } };
      const size = Number(req.query.get('size') || 100);
      const p = Number(req.query.get('page') || 1);
      const list = rows[m[1]];
      const more = p * size < list.length;
      return { json: { count: list.length, next: more ? `${ORIGIN}/api/database/rows/table/${m[1]}/?page=${p + 1}&size=${size}&user_field_names=true` : null, previous: null, results: list.slice((p - 1) * size, p * size) } };
    }
    return { status: 404, json: { error: 'URL_NOT_FOUND', detail: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addCustomer(450) };
};

module.exports = { createBaserowApi, ORIGIN };
