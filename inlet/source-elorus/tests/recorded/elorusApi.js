'use strict';
// Recorded Elorus API for the tests, written by hand in the shape of Elorus's
// API documentation (developer.elorus.com); NOT captured from a real
// organization. Every name and number in it is made up.
//
// API key (Authorization: Token <key>) and organization (X-Elorus-Organization)
// on https://api.elorus.com/v1.2. Lists take page and page_size and answer
// { count, next, previous, results }; amounts are text. Errors are { detail };
// one 429.

const ORIGIN = 'https://api.elorus.com';
const KEY = 'recorded_elorus_key';
const ORG = '1180000000000000001';

const createElorusApi = () => {
  let calls = 0;
  const doc = (id, n) => ({ id: String(id), status: 'issued', draft: false, number: String(n), sequence: '1180000000000000101', sequence_flat: 'INV', date: '2026-01-05', due_date: '2026-01-20', client: '1180000000000000201', client_display_name: 'Acme Ltd', currency_code: 'EUR', exchange_rate: '1.000000', net: '100.00', total: '124.00', payable: '124.00', paid: '0.00', is_void: false, created: '2026-01-05T10:00:00.000000Z', modified: '2026-01-05T10:00:00.000000Z' });
  const lists = {
    contacts: [
      { id: '1180000000000000201', active: true, company: 'Acme Ltd', first_name: '', last_name: '', vat_number: 'EL123456789', is_client: true, is_supplier: false, client_type: '1', default_currency_code: 'EUR', email: [{ email: 'billing@example.com', primary: true }], phones: [], addresses: [{ city: 'Athens', country: 'GR' }], tags: [], created: '2026-01-02T10:00:00.000000Z', modified: '2026-01-02T10:00:00.000000Z' },
      { id: '1180000000000000202', active: false, company: '', first_name: 'Eleni', last_name: 'Papa', is_client: false, is_supplier: true, created: '2026-01-03T10:00:00.000000Z', modified: '2026-01-03T10:00:00.000000Z' },
    ],
    invoices: [],
    estimates: [{ ...doc('1180000000000000301', 1), valid_until: '2026-02-05' }],
    expenses: [{ id: '1180000000000000401', status: 'issued', draft: false, number: 'E-1', date: '2026-01-04', supplier: '1180000000000000202', supplier_display_name: 'Eleni Papa', currency_code: 'EUR', net: '50.00', total: '62.00', payable: '62.00', paid: '62.00', is_void: false, created: '2026-01-04T10:00:00.000000Z', modified: '2026-01-04T10:00:00.000000Z' }],
    products: [{ id: '1180000000000000501', title: 'Consulting', code: 'C1', description: '', active: true, sale_value: '80.00', purchase_value: null, unit_measure: 1, manage_stock: false, stock: null, created: '2026-01-01T10:00:00.000000Z', modified: '2026-01-01T10:00:00.000000Z' }],
  };
  const add = (k) => lists.invoices.push(doc(`11800000000000${String(k).padStart(5, '0')}`, k + 1));
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { detail: 'Invalid token.' } };
    if (req.headers['x-elorus-organization'] !== ORG) return { status: 403, json: { detail: 'You do not have permission to perform this action.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const name = req.path.replace('/v1.2/', '').replace(/\/$/, '');
    const list = lists[name];
    if (!list) return { status: 404, json: { detail: 'Not found.' } };
    const size = Number(req.query.get('page_size') || 50);
    const p = Number(req.query.get('page') || 1);
    const at = (n) => `${ORIGIN}/v1.2/${name}/?page=${n}&page_size=${size}`;
    return { json: { count: list.length, next: p * size < list.length ? at(p + 1) : null, previous: p > 1 ? at(p - 1) : null, results: list.slice((p - 1) * size, p * size) } };
  };
  return { key: KEY, org: ORG, handler, advance: () => add(215) };
};

module.exports = { createElorusApi, ORIGIN };
