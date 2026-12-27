'use strict';
// Recorded Qonto Business API for the tests, written by hand in the shape of
// Qonto's API documentation (docs.qonto.com); NOT captured from a real
// account. Every name and number in it is made up.
//
// The Authorization header is "<login>:<secret key>". /v2/organization
// answers { organization: { ..., bank_accounts } }. /v2/transactions needs
// bank_account_id (or iban), takes updated_at_from, sort_by, page and
// per_page (at most 100) and answers { transactions, meta: { current_page,
// next_page, prev_page, total_pages, total_count, per_page } }; memberships
// and labels answer the same way under their own key.

const ORIGIN = 'https://thirdparty.qonto.com';
const LOGIN = 'acme-sas-1234';
const SECRET = 'qonto-recorded-secret';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createQontoApi = () => {
  let calls = 0;
  const accounts = [
    { id: 'ba-main', slug: 'acme-bank-account-1', name: 'Main account', iban: 'FR7616958000010000000000001', bic: 'QNTOFRP1XXX', currency: 'EUR', status: 'active', main: true, is_external_account: false, balance: 10250.5, balance_cents: 1025050, authorized_balance: 10000.5, authorized_balance_cents: 1000050, updated_at: iso(T0) },
    { id: 'ba-tax', slug: 'acme-bank-account-2', name: 'Taxes', iban: 'FR7616958000010000000000002', bic: 'QNTOFRP1XXX', currency: 'EUR', status: 'active', main: false, is_external_account: false, balance: 3000, balance_cents: 300000, authorized_balance: 3000, authorized_balance_cents: 300000, updated_at: iso(T0) },
  ];
  const tx = [];
  const add = (k) => { const acct = k % 5 === 0 ? 'ba-tax' : 'ba-main'; const cents = 1000 + k * 37; tx.push({ id: `tx-${k}`, transaction_id: `acme-${k}`, bank_account_id: acct, amount: cents / 100, amount_cents: cents, local_amount: cents / 100, local_amount_cents: cents, currency: 'EUR', local_currency: 'EUR', side: k % 3 ? 'debit' : 'credit', operation_type: k % 3 ? 'card' : 'income', status: 'completed', label: `Shop ${k % 8}`, clean_counterparty_name: `Shop ${k % 8}`, reference: null, note: null, vat_amount: null, vat_rate: null, initiator_id: null, card_last_digits: k % 3 ? '4242' : null, label_ids: [], attachment_ids: [], cashflow_category: { id: 'c1', name: k % 3 ? 'Supplies' : 'Sales' }, settled_at: iso(T0 + k * 3600000), emitted_at: iso(T0 + k * 3600000), created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + k * 3600000) }); };
  for (let k = 0; k < 260; k += 1) add(k);
  const memberships = [{ id: 'm-1', first_name: 'Ada', last_name: 'Lee', role: 'owner', team_id: 't-1', status: 'active' }, { id: 'm-2', first_name: 'Bo', last_name: 'Ray', role: 'employee', team_id: 't-1', status: 'active' }];
  const labels = [{ id: 'l-1', name: 'Travel', parent_id: null }, { id: 'l-2', name: 'Trains', parent_id: 'l-1' }];
  const list = (key, all, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 100), 100);
    const page = Number(req.query.get('page') || 1);
    const pagesCount = Math.ceil(all.length / per);
    return { json: { [key]: all.slice((page - 1) * per, page * per), meta: { current_page: page, next_page: page < pagesCount ? page + 1 : null, prev_page: page > 1 ? page - 1 : null, total_pages: pagesCount, total_count: all.length, per_page: per } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `${LOGIN}:${SECRET}`) return { status: 401, json: { errors: [{ code: 'unauthorized', detail: 'Invalid credentials' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ detail: 'Too many requests' }] } };
    if (req.path === '/v2/organization') return { json: { organization: { id: 'org-1', slug: LOGIN, legal_name: 'Acme SAS', bank_accounts: accounts } } };
    if (req.path === '/v2/memberships') return list('memberships', memberships, req);
    if (req.path === '/v2/labels') return list('labels', labels, req);
    if (req.path !== '/v2/transactions') return { status: 404, json: { errors: [{ detail: 'Not found' }] } };
    const acct = req.query.get('bank_account_id');
    if (!acct) return { status: 422, json: { errors: [{ detail: 'bank_account_id or iban is required' }] } };
    const from = req.query.get('updated_at_from');
    const all = tx.filter((t) => t.bank_account_id === acct && (!from || t.updated_at >= from)).sort((a, b) => a.updated_at.localeCompare(b.updated_at));
    return list('transactions', all, req);
  };
  return { login: LOGIN, secret: SECRET, handler, advance: () => { add(260); tx[7].note = 'Lunch with client'; tx[7].updated_at = iso(T0 + 300 * 3600000); } };
};

module.exports = { createQontoApi, ORIGIN };
