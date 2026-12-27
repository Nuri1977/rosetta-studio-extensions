'use strict';
// Recorded Grist REST API for the tests, written by hand in the shape of
// Grist's API reference (support.getgrist.com/api/); NOT captured from a real
// account. Every site, document and row in it is made up.
//
// Bearer API key. /orgs and /orgs/:org/workspaces answer arrays (workspaces
// carry their docs); tables and records come under "tables" and "records".

const ORIGIN = 'https://acme.getgrist.example.com';
const KEY = 'grist_recorded_key';

const createGristApi = () => {
  let calls = 0;
  const ws = (id, docs) => ({ id, name: `Workspace ${id}`, access: 'owners', createdAt: '2026-10-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z', docs });
  const doc = (id, name) => ({ id, name, urlId: null, access: 'owners', isPinned: false, createdAt: '2026-10-02T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z' });
  const orgs = [{ id: 7, name: 'Acme', domain: 'acme', access: 'owners', owner: null, createdAt: '2026-09-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' }];
  const workspaces = { 7: [ws(11, [doc('dCrm1', 'CRM'), doc('dInv2', 'Inventory')]), ws(12, [])] };
  const tables = { dCrm1: ['Contacts'], dInv2: ['Items', 'Moves'] };
  const records = { 'dCrm1/Contacts': [{ id: 1, fields: { Name: 'Ana', Email: 'ana@example.com' } }, { id: 2, fields: { Name: 'Ben', Email: 'ben@example.com' } }], 'dInv2/Items': [{ id: 1, fields: { Item: 'Bolt', Qty: 40 } }], 'dInv2/Moves': [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/api/orgs') return { json: orgs };
    let m = req.path.match(/^\/api\/orgs\/(\d+)\/workspaces$/);
    if (m) return { json: workspaces[m[1]] || [] };
    m = req.path.match(/^\/api\/docs\/([^/]+)\/tables$/);
    if (m && tables[m[1]]) return { json: { tables: tables[m[1]].map((id, i) => ({ id, fields: { tableRef: i + 1, onDemand: false } })) } };
    m = req.path.match(/^\/api\/docs\/([^/]+)\/tables\/([^/]+)\/records$/);
    if (m && records[`${m[1]}/${m[2]}`]) return { json: { records: records[`${m[1]}/${m[2]}`] } };
    return { status: 404, json: { error: 'not found' } };
  };
  const advance = () => { records['dInv2/Moves'].push({ id: 1, fields: { Item: 1, Delta: -5 } }); records['dCrm1/Contacts'][0].fields.Email = 'ana@new.example.com'; };
  return { handler, key: KEY, advance };
};

module.exports = { createGristApi, ORIGIN };
