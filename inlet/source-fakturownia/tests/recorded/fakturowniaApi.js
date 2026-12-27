'use strict';
// Recorded Fakturownia API for the tests, written by hand in the shape of its
// API documentation (github.com/fakturownia/API: invoices, clients, products,
// payments); NOT captured from a real account. Every company in it is made up.
//
// The token goes in the api_token query parameter. Lists answer a plain JSON
// list, paged with page and per_page; invoices.json takes period (all here).

const ORIGIN = 'https://acme.fakturownia.pl';
const TOKEN = 'Rc0rdedTok3nAbc/acme';

const createFakturowniaApi = () => {
  let calls = 0;
  const inv = (id, number, status, gross, paid, upd) => ({ id, kind: 'vat', number, status, sell_date: '2026-12-01', issue_date: '2026-12-01', payment_to: '2026-12-15', paid_date: null, client_id: 501, buyer_name: 'Kawa Sp. z o.o.', buyer_tax_no: '5250000000', price_net: String((gross / 1.23).toFixed(2)), price_tax: String((gross - gross / 1.23).toFixed(2)), price_gross: String(gross.toFixed(2)), paid: String(paid.toFixed(2)), currency: 'PLN', payment_type: 'transfer', lang: 'pl', created_at: '2026-12-01T09:00:00.000+01:00', updated_at: upd });
  const invoices = [inv(9001, 'FV 1/12/2026', 'issued', 1230, 0, '2026-12-01T09:00:00.000+01:00'), inv(9002, 'FV 2/12/2026', 'paid', 615, 615, '2026-12-03T09:00:00.000+01:00'), inv(9003, 'FV 3/12/2026', 'sent', 246, 0, '2026-12-05T09:00:00.000+01:00')];
  const clients = [{ id: 501, name: 'Kawa Sp. z o.o.', shortcut: 'Kawa', tax_no: '5250000000', email: 'biuro@example.com', phone: null, street: 'Prosta 1', city: 'Warszawa', post_code: '00-001', country: 'PL', company: true, created_at: '2026-11-01T09:00:00.000+01:00', updated_at: '2026-11-01T09:00:00.000+01:00' }, { id: 502, name: 'Jan Nowak', shortcut: 'Nowak', tax_no: null, email: 'jan@example.com', phone: '+48 500 000 000', street: null, city: 'Kraków', post_code: null, country: 'PL', company: false, created_at: '2026-11-05T09:00:00.000+01:00', updated_at: '2026-11-05T09:00:00.000+01:00' }];
  const products = [{ id: 71, name: 'Consulting hour', code: 'C-1', price_net: '200.0', tax: '23', price_gross: '246.0', currency: 'PLN', quantity_unit: 'godz.', service: true, disabled: false, created_at: '2026-10-01T09:00:00.000+02:00', updated_at: '2026-10-01T09:00:00.000+02:00' }];
  const payments = [{ id: 31, name: 'Payment for FV 2/12/2026', price: '615.0', paid: true, paid_date: '2026-12-03', currency: 'PLN', invoice_id: 9002, provider: 'transfer', description: null, created_at: '2026-12-03T09:00:00.000+01:00', updated_at: '2026-12-03T09:00:00.000+01:00' }];
  const list = (all, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 25), 100);
    const page = Number(req.query.get('page') || 1);
    return { json: all.slice((page - 1) * per, page * per) };
  };
  const handler = (req) => {
    if (req.query.get('api_token') !== TOKEN) return { status: 401, json: { code: 'error', message: 'You must be logged in to gain access to the site' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'error', message: 'Too many requests' } };
    switch (req.path) {
      case '/invoices.json': return list(req.query.get('period') === 'all' ? invoices : [], req);
      case '/clients.json': return list(clients, req);
      case '/products.json': return list(products, req);
      case '/payments.json': return list(payments, req);
      default: return { status: 404, json: { code: 'error', message: 'Not found' } };
    }
  };
  const advance = () => {
    invoices[0] = { ...invoices[0], status: 'paid', paid: '1230.00', paid_date: '2026-12-20', updated_at: '2026-12-20T09:00:00.000+01:00' };
    payments.push({ ...payments[0], id: 32, name: 'Payment for FV 1/12/2026', price: '1230.0', paid_date: '2026-12-20', invoice_id: 9001 });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createFakturowniaApi, ORIGIN };
