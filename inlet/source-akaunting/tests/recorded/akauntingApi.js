'use strict';
// Recorded Akaunting API for the tests, written by hand in the shape of
// Akaunting's API documentation (developer docs and its published API
// collection); NOT captured from a real server. Every company, contact and
// amount in it is made up.
//
// Basic sign-in with a user's email and password; the company in company_id
// (and X-Company). Lists are Laravel resource pages: data, links, meta with
// current_page and last_page, sized by limit.

const ORIGIN = 'https://books.example.com';
const EMAIL = 'api@example.com';
const PASSWORD = 'ak-recorded';

const createAkauntingApi = () => {
  let calls = 0;
  const t = '2026-12-20T10:00:00+00:00';
  const base = (id) => ({ id, company_id: 1, created_from: 'core::api', created_by: 1, created_at: t, updated_at: t });
  const accounts = [{ ...base(1), name: 'Cash', number: '1', currency_code: 'EUR', opening_balance: 0, opening_balance_formatted: '€0.00', current_balance: 1250.5, current_balance_formatted: '€1,250.50', bank_name: null, bank_phone: null, bank_address: null, enabled: true }];
  const categories = [{ ...base(1), name: 'Sales', type: 'income', color: '#6da252', enabled: true, parent_id: null }, { ...base(2), name: 'Rent', type: 'expense', color: '#d2b48c', enabled: true, parent_id: null }];
  const contact = (id, type, name) => ({ ...base(id), user_id: null, type, name, email: `${name.toLowerCase()}@example.org`, tax_number: null, phone: null, address: 'Main 1', city: 'Skopje', zip_code: '1000', state: null, country: 'MK', website: null, currency_code: 'EUR', enabled: true, reference: null });
  const contacts = [contact(1, 'customer', 'Acme'), contact(2, 'vendor', 'Landlord')];
  const items = [{ ...base(1), type: 'service', name: 'Consulting', description: 'Hourly', sale_price: 80, sale_price_formatted: '€80.00', purchase_price: 0, category_id: 1, tax_ids: [], picture: null, enabled: true }];
  const doc = (id, type, num, amount, status) => ({ ...base(id), type, document_number: num, order_number: '', status, issued_at: '2026-12-01T00:00:00+00:00', due_at: '2026-12-31T00:00:00+00:00', amount, amount_formatted: `€${amount}`, currency_code: 'EUR', currency_rate: 1, contact_id: type === 'invoice' ? 1 : 2, contact_name: type === 'invoice' ? 'Acme' : 'Landlord', contact_email: null, contact_tax_number: null, category_id: type === 'invoice' ? 1 : 2, parent_id: 0, notes: null, items: { data: [{ name: 'Consulting', quantity: 10, price: 80 }] }, totals: { data: [] } });
  const documents = [doc(1, 'invoice', 'INV-00001', 800, 'sent'), doc(2, 'invoice', 'INV-00002', 400, 'draft'), doc(3, 'bill', 'BILL-0001', 600, 'received')];
  const transactions = [{ ...base(1), type: 'income', number: 'TRA-00001', account_id: 1, paid_at: '2026-12-15T00:00:00+00:00', amount: 800, amount_formatted: '€800.00', currency_code: 'EUR', currency_rate: 1, document_id: 1, contact_id: 1, description: '', category_id: 1, payment_method: 'offline-payments.cash.1', reference: null, parent_id: 0, split_id: null }];
  const taxes = [{ ...base(1), name: 'VAT', rate: 18, type: 'normal', enabled: true }];
  const currencies = [{ ...base(1), name: 'Euro', code: 'EUR', rate: 1, precision: '2', symbol: '€', symbol_first: 1, decimal_mark: ',', thousands_separator: '.', enabled: true }];
  const page = (req, all) => {
    const limit = Number(req.query.get('limit') || 25);
    const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(all.length / limit));
    return { json: { data: all.slice((p - 1) * limit, p * limit), links: { first: `${ORIGIN}${req.path}?page=1`, last: `${ORIGIN}${req.path}?page=${last}`, prev: null, next: p < last ? `${ORIGIN}${req.path}?page=${p + 1}` : null }, meta: { current_page: p, from: 1, last_page: last, path: `${ORIGIN}${req.path}`, per_page: limit, to: all.length, total: all.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${EMAIL}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { message: 'Invalid credentials.' } };
    if (req.query.get('company_id') !== '1' || req.headers['x-company'] !== '1') return { status: 403, json: { message: 'Forbidden' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/ping') return { json: { status: 'ok', timestamp: t } };
    const lists = { accounts, categories, contacts, items, transactions, taxes, currencies };
    const name = req.path.replace('/api/', '');
    if (lists[name]) return page(req, lists[name]);
    if (name === 'documents') { const type = (req.query.get('search') || '').replace('type:', ''); return page(req, documents.filter((d) => d.type === type)); }
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { documents.push(doc(4, 'invoice', 'INV-00003', 120, 'paid')); contacts.push(contact(3, 'customer', 'Globex')); };
  return { handler, email: EMAIL, password: PASSWORD, advance };
};

module.exports = { createAkauntingApi, ORIGIN };
