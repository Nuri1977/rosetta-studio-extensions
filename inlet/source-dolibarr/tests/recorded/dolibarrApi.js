'use strict';
// Recorded Dolibarr REST API for the tests, written by hand in the shape of
// the Dolibarr REST API explorer (/api/index.php, Dolibarr 19-20); NOT
// captured from a real install. Every name in it is made up.
//
// DOLAPIKEY header. Lists take sortfield, sortorder, limit and page (from 0)
// and answer a JSON array, or 404 { error: { code, message } } when a page
// is empty. Most values are text, numbers included ("100.00000000"); dates
// are Unix seconds. One 429.

const ORIGIN = 'https://erp.example.com';
const KEY = 'doli_recorded';

const createDolibarrApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 60 * 86400;
  const tp = (k) => ({ id: String(k), name: `Company ${k}`, name_alias: '', client: k % 3 === 0 ? '3' : '1', fournisseur: k % 10 === 0 ? '1' : '0', code_client: `CU2601-${String(k).padStart(5, '0')}`, code_fournisseur: k % 10 === 0 ? `SU2601-${k}` : null, email: `info${k}@example.com`, phone: null, town: 'Skopje', zip: '1000', country_code: 'MK', tva_intra: '', status: '1', date_creation: T0 + k * 60, date_modification: T0 + k * 60, array_options: [], db: {} });
  const thirdparties = Array.from({ length: 100 }, (_, k) => tp(k + 1));
  const contacts = [{ id: '1', socid: '1', firstname: 'Ana', lastname: 'Petrova', email: 'ana@example.com', phone_pro: '+389 2 000 000', poste: 'Buyer', statut: '1', date_creation: T0, date_modification: T0 }];
  const products = [
    { id: '1', ref: 'WIDGET', label: 'Widget', type: '0', price: '10.00000000', price_ttc: '11.80000000', tva_tx: '18.000', status: '1', status_buy: '1', stock_reel: '42', barcode: null, date_creation: T0, date_modification: T0 },
    { id: '2', ref: 'SUPPORT-H', label: 'Support hour', type: '1', price: '50.00000000', price_ttc: '59.00000000', tva_tx: '18.000', status: '1', status_buy: '0', stock_reel: null, barcode: null, date_creation: T0, date_modification: T0 },
  ];
  const line = (pid, qty, price) => ({ id: `l${pid}`, fk_product: String(pid), qty: String(qty), subprice: price, total_ht: String(qty * Number(price)) });
  const invoices = [
    { id: '1', ref: 'FA2601-0001', ref_client: 'PO-77', socid: '1', type: '0', status: '2', paye: '1', total_ht: '20.00000000', total_tva: '3.60000000', total_ttc: '23.60000000', multicurrency_code: 'EUR', date: T0 + 86400, date_lim_reglement: T0 + 31 * 86400, lines: [line(1, 2, '10.00000000')], date_creation: T0 + 86400, date_modification: T0 + 86400 },
    { id: '2', ref: 'FA2601-0002', ref_client: '', socid: '3', type: '0', status: '1', paye: '0', total_ht: '100.00000000', total_tva: '18.00000000', total_ttc: '118.00000000', multicurrency_code: 'EUR', date: T0 + 2 * 86400, date_lim_reglement: T0 + 32 * 86400, lines: [line(2, 2, '50.00000000')], date_creation: T0 + 2 * 86400, date_modification: T0 + 2 * 86400 },
  ];
  const orders = [{ id: '1', ref: 'CO2601-0001', ref_client: 'PO-77', socid: '1', status: '3', billed: '1', total_ht: '20.00000000', total_tva: '3.60000000', total_ttc: '23.60000000', multicurrency_code: 'EUR', date_commande: T0, delivery_date: null, lines: [line(1, 2, '10.00000000')], date_creation: T0, date_modification: T0 }];
  const users = [{ id: '1', login: 'admin', firstname: '', lastname: 'SuperAdmin', email: 'admin@example.com', job: '', admin: '1', employee: '1', statut: '1', datec: T0, datem: T0, datelastlogin: T0 + 3600, pass_indatabase_crypted: 'not-read', api_key: 'not-read' }];
  const lists = { '/thirdparties': thirdparties, '/contacts': contacts, '/products': products, '/invoices': invoices, '/orders': orders, '/users': users };
  const handler = (req) => {
    if (req.headers.dolapikey !== KEY) return { status: 401, json: { error: { code: 401, message: 'Unauthorized: Access denied' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, message: 'Too Many Requests' } } };
    const p = req.path.replace('/api/index.php', '');
    if (p === '/status') return { json: { success: { code: 200, dolibarr_version: '20.0.2', access_locked: '0' } } };
    const all = lists[p];
    if (all) {
      if (req.query.get('sortfield') !== 't.rowid') return { status: 400, json: { error: { code: 400, message: 'Bad Request: sortfield' } } };
      const limit = Number(req.query.get('limit') || 100);
      const page = Number(req.query.get('page') || 0);
      const rows = all.slice(page * limit, (page + 1) * limit);
      if (!rows.length) return { status: 404, json: { error: { code: 404, message: 'Not Found: No result found' } } };
      return { json: rows };
    }
    return { status: 404, json: { error: { code: 404, message: 'Not Found' } } };
  };
  const advance = () => {
    thirdparties.push(tp(101));
    invoices[1] = { ...invoices[1], status: '2', paye: '1', date_modification: Math.floor(Date.now() / 1000) };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createDolibarrApi, ORIGIN };
