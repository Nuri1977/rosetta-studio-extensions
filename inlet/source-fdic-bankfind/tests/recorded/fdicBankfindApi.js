'use strict';
// Recorded FDIC BankFind Suite API for the tests, written by hand in the
// shape of the documented API (api.fdic.gov/banks/docs: institutions,
// failures and locations with filters, fields, sort_by, limit and offset);
// NOT captured from the real service. The banks in it are made up.

const ORIGIN = 'https://api.fdic.gov';
const P = '/banks';

const createFdicBankfindApi = () => {
  const inst = [
    { CERT: 1001, NAME: 'Hudson Valley Sample Bank', CITY: 'Albany', STALP: 'NY', STNAME: 'New York', ACTIVE: 1, ASSET: 412000, DEP: 380500, REPDTE: '09/30/2026', ESTYMD: '03/01/1921', DATEUPDT: '11/04/2026', BKCLASS: 'NM' },
    { CERT: 1002, NAME: 'Empire Example Trust', CITY: 'Buffalo', STALP: 'NY', STNAME: 'New York', ACTIVE: 1, ASSET: 98000, DEP: 85000, REPDTE: '09/30/2026', BKCLASS: 'SM' },
    { CERT: 1003, NAME: 'Old Harbor Savings', CITY: 'Utica', STALP: 'NY', ACTIVE: 0, ENDEFYMD: '05/12/2019' },
    { CERT: 2001, NAME: 'Prairie Test Bank', CITY: 'Topeka', STALP: 'KS', ACTIVE: 1 },
  ];
  const failures = [{ CERT: 1003, NAME: 'Old Harbor Savings', CITYST: 'UTICA, NY', PSTALP: 'NY', FAILDATE: '5/12/2019', FAILYR: 2019, RESTYPE: 'FAILURE', RESTYPE1: 'PA', SAVR: 'DIF', QBFASSET: 51000, QBFDEP: 47000, COST: 6200 }];
  const locs = [{ UNINUM: 90001, CERT: 1001, NAME: 'Hudson Valley Sample Bank', OFFNAME: 'Main Office', OFFNUM: 0, MAINOFF: 1, STALP: 'NY', LATITUDE: 42.65, LONGITUDE: -73.75 }];
  const match = (row, filters) => !filters || filters.split(' AND ').every((f) => { const [k, v] = f.split(':'); return String(row[k]) === v.replace(/"/g, ''); });
  const answer = (rows, req) => {
    const fields = (req.query.get('fields') || '').split(','); const limit = Number(req.query.get('limit')); const offset = Number(req.query.get('offset') || 0);
    if (req.query.get('format') !== 'json') return { status: 400, json: { error: { message: 'format' } } };
    if (req.query.get('api_key') && req.query.get('api_key') !== 'demo-key') return { status: 403, json: { error: { message: 'Invalid api_key' } } };
    const hit = rows.filter((r) => match(r, req.query.get('filters'))).sort((a, b) => (a[req.query.get('sort_by')] || 0) - (b[req.query.get('sort_by')] || 0));
    return { json: { meta: { total: hit.length, parameters: {} }, data: hit.slice(offset, offset + limit).map((r) => ({ data: Object.fromEntries(fields.filter((f) => f in r).map((f) => [f, r[f]])), score: 0 })), totals: { count: hit.length } } };
  };
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/institutions') return answer(inst, req);
    if (op === '/failures') return answer(failures, req);
    if (op === '/locations') return answer(locs, req);
    return { status: 404, json: { error: { message: 'Not Found' } } };
  };
  return { handler, advance: () => { inst.push({ CERT: 1004, NAME: 'New Example Bank', CITY: 'Ithaca', STALP: 'NY', ACTIVE: 1 }); inst[0].ASSET = 415500; } };
};

module.exports = { createFdicBankfindApi, ORIGIN };
