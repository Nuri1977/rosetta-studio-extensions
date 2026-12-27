'use strict';
// Recorded Firefly III REST API (v1) for the tests, written by hand in the
// shape of the Firefly III API reference (api-docs.firefly-iii.org); NOT
// captured from a real server. Every name and amount in it is made up.
//
// Bearer personal access token on <server>/api/v1. Lists take page and limit
// and answer JSON:API { data: [{ type, id, attributes }], meta: { pagination:
// { total, count, per_page, current_page, total_pages } }, links }. IDs and
// amounts are text. /transactions takes start (a day) and answers transaction
// groups, each with its splits in attributes.transactions. Errors are
// { message }; one 429.

const ORIGIN = 'https://money.example.com';
const TOKEN = 'firefly_recorded_token';
const DAY = 24 * 3600000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createFireflyApi = () => {
  let calls = 0;
  const groups = [];
  const today = Date.parse(`${day(Date.now())}T00:00:00Z`);
  const split = (j, t, extra) => ({ user: '1', transaction_journal_id: String(j), type: 'withdrawal', date: new Date(t).toISOString().replace('.000Z', '+00:00'), order: 0, currency_code: 'EUR', amount: '12.50', foreign_amount: null, foreign_currency_code: null, description: `Groceries ${j}`, source_id: '1', source_name: 'Checking', source_type: 'Asset account', destination_id: '5', destination_name: 'Shop', destination_type: 'Expense account', budget_id: '2', budget_name: 'Food', category_id: '3', category_name: 'Groceries', bill_id: null, bill_name: null, reconciled: false, notes: null, tags: ['weekly'], external_id: null, ...extra });
  const addGroup = (k, t, splits = 1) => groups.push({ type: 'transactions', id: String(900 + k), attributes: { created_at: '2026-01-01T10:00:00+00:00', updated_at: '2026-01-01T10:00:00+00:00', user: '1', group_title: splits > 1 ? `Split ${k}` : null, transactions: Array.from({ length: splits }, (_, s) => split(5000 + k * 10 + s, t, { order: s })) } });
  // 120 groups, one a day, the newest 10 days ago; every tenth has two splits.
  for (let k = 0; k < 120; k += 1) addGroup(k, today - (129 - k) * DAY, k % 10 ? 1 : 2);
  const res = (type, id, attributes) => ({ type, id: String(id), attributes: { created_at: '2026-01-01T10:00:00+00:00', updated_at: '2026-01-02T10:00:00+00:00', ...attributes } });
  const lists = {
    accounts: [res('accounts', 1, { active: true, name: 'Checking', type: 'asset', account_role: 'defaultAsset', currency_code: 'EUR', current_balance: '1234.56', current_balance_date: '2026-12-01T00:00:00+00:00', iban: 'NL00BANK0123456789', account_number: null, opening_balance: '100.00', opening_balance_date: '2026-01-01T00:00:00+00:00', include_net_worth: true, notes: null }), res('accounts', 5, { active: true, name: 'Shop', type: 'expense', current_balance: '0', include_net_worth: false })],
    budgets: [res('budgets', 2, { name: 'Food', active: true, order: 1, notes: null, auto_budget_type: 'reset', auto_budget_amount: '400', auto_budget_period: 'monthly' })],
    categories: [res('categories', 3, { name: 'Groceries', notes: null })],
    tags: [res('tags', 4, { tag: 'weekly', date: null, description: 'Weekly shop' })],
    bills: [res('bills', 6, { name: 'Rent', amount_min: '900.00', amount_max: '900.00', currency_code: 'EUR', date: '2026-01-01T00:00:00+00:00', end_date: null, extension_date: null, repeat_freq: 'monthly', skip: 0, active: true, notes: null })],
  };
  const page = (req, all) => {
    const size = Number(req.query.get('limit') || 50);
    const n = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(all.length / size));
    return { json: { data: all.slice((n - 1) * size, n * size), meta: { pagination: { total: all.length, count: Math.min(size, Math.max(0, all.length - (n - 1) * size)), per_page: size, current_page: n, total_pages: pages } }, links: {} } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.', exception: 'AuthenticationException' } };
    if (!String(req.headers.accept).includes('application/vnd.api+json')) return { status: 400, json: { message: 'Accept header' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/v1/about/user') return { json: { data: { type: 'users', id: '1', attributes: { email: 'ana@acme.example', role: 'owner' } } } };
    if (req.path === '/api/v1/transactions') {
      const start = req.query.get('start');
      return page(req, groups.filter((g) => !start || g.attributes.transactions[0].date.slice(0, 10) >= start));
    }
    const m = req.path.match(/^\/api\/v1\/(\w+)$/);
    if (m && lists[m[1]]) return page(req, lists[m[1]]);
    return { status: 404, json: { message: 'Resource not found' } };
  };
  // A new transaction two days ago.
  return { token: TOKEN, handler, advance: () => addGroup(120, today - 2 * DAY) };
};

module.exports = { createFireflyApi, ORIGIN };
