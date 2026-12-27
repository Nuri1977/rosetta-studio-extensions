'use strict';
// Recorded Ralph API for the tests, written by hand in the shape of its API
// documentation (ralph-ng.readthedocs.io, "Ralph API": data-center-assets,
// back-office-assets, licences, data-centers, users); NOT captured from a real
// server. Every asset and person in it is made up.
//
// Authorization: Token …. Lists answer { count, next, previous, results },
// paged with limit and offset (next is a full link).

const ORIGIN = 'https://ralph.example.com';
const TOKEN = '0f1e2d3c4b5a69788796a5b4c3d2e1f0recorded';

const createRalphApi = () => {
  let calls = 0;
  const model = (name, maker) => ({ id: 1, name, manufacturer: { id: 1, name: maker } });
  const rack = { id: 3, name: 'R-12', server_room: { id: 2, name: 'Room A', data_center: { id: 1, name: 'DC Warsaw' } } };
  const dca = (id, host, status, mod) => ({ id, hostname: host, sn: `SN${id}`, barcode: `BC${id}`, status, model: model('PowerEdge R650', 'Dell'), service_env: { id: 5, service: 'Payments', environment: 'prod' }, remarks: '', price: '8200.00', invoice_no: 'FV/1/2026', invoice_date: '2026-02-01', order_no: null, depreciation_end_date: '2029-02-01', force_depreciation: false, created: '2026-02-03T10:00:00', modified: mod, rack, position: id % 40, orientation: 'front', management_ip: `10.0.0.${id % 250}` });
  const dcAssets = [dca(101, 'pay-db-1', 'in use', '2026-11-01T10:00:00'), dca(102, 'pay-db-2', 'in use', '2026-11-01T10:00:00'), dca(103, 'spare-1', 'free', '2026-11-02T10:00:00')];
  const boAssets = [{ id: 201, hostname: 'LAP-0042', sn: 'C02LAP42', barcode: 'BO-42', status: 'in use', model: model('MacBook Air 13', 'Apple'), service_env: null, remarks: '', price: '1299.00', invoice_no: 'FV/7/2026', invoice_date: '2026-03-10', order_no: null, depreciation_end_date: '2029-03-10', force_depreciation: false, created: '2026-03-11T10:00:00', modified: '2026-03-11T10:00:00', user: { id: 9, username: 'ana.k' }, owner: { id: 2, username: 'it.admin' }, warehouse: { id: 1, name: 'HQ storeroom' }, region: { id: 1, name: 'PL' }, location: 'Floor 3', imei: null }];
  const licences = [{ id: 301, niw: 'LIC-9', sn: 'XXXX-YYYY', number_bought: 50, licence_type: { id: 1, name: 'Per seat' }, software: { id: 4, name: 'Office suite' }, manufacturer: { id: 6, name: 'Contoso' }, region: { id: 1, name: 'PL' }, valid_thru: '2027-12-31', invoice_date: '2026-01-02', invoice_no: 'FV/2/2026', order_no: null, price: '6000.00', remarks: '', created: '2026-01-02T10:00:00', modified: '2026-01-02T10:00:00' }];
  const dcs = [{ id: 1, name: 'DC Warsaw', show_on_dashboard: true, visualization_cols_num: 20, visualization_rows_num: 20 }];
  const users = [{ id: 9, username: 'ana.k', first_name: 'Ana', last_name: 'Kowalska', email: 'ana@example.com', country: 'PL', city: 'Warszawa', company: 'Example', department: 'Finance', employee_id: 'E-9', is_active: true, last_login: '2026-12-20T08:00:00' }, { id: 2, username: 'it.admin', first_name: 'IT', last_name: 'Admin', email: 'it@example.com', country: 'PL', city: null, company: 'Example', department: 'IT', employee_id: null, is_active: true, last_login: null }];
  const list = (all, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 2);
    const offset = Number(req.query.get('offset') || 0);
    const next = offset + limit < all.length ? `${ORIGIN}${req.path}?limit=${limit}&offset=${offset + limit}` : null;
    return { json: { count: all.length, next, previous: null, results: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    switch (req.path) {
      case '/api/data-center-assets/': return list(dcAssets, req);
      case '/api/back-office-assets/': return list(boAssets, req);
      case '/api/licences/': return list(licences, req);
      case '/api/data-centers/': return list(dcs, req);
      case '/api/users/': return list(users, req);
      default: return { status: 404, json: { detail: 'Not found.' } };
    }
  };
  const advance = () => {
    dcAssets[2] = { ...dcAssets[2], hostname: 'pay-db-3', status: 'in use', modified: '2026-12-20T10:00:00' };
    boAssets.push({ ...boAssets[0], id: 202, hostname: 'LAP-0043', sn: 'C02LAP43', barcode: 'BO-43', user: { id: 2, username: 'it.admin' } });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createRalphApi, ORIGIN };
