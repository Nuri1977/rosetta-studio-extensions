'use strict';
// Recorded Lunch Money API for the tests, written by hand in the shape of
// Lunch Money's API v1 documentation (lunchmoney.dev); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer access token on dev.lunchmoney.app/v1. /transactions takes
// start_date and end_date (YYYY-MM-DD, both or neither), limit and offset and
// answers { transactions, has_more }; /categories answers { categories },
// /tags a bare list, /assets { assets }, /plaid_accounts { plaid_accounts },
// /me the user. A refused token answers 401 { error }.

const ORIGIN = 'https://dev.lunchmoney.app';
const TOKEN = 'lm_recorded_token';
const day = (d) => new Date(Date.UTC(2026, 0, 1) + d * 86400000).toISOString().slice(0, 10);
const P = '/v1';

const createLunchMoneyApi = () => {
  let calls = 0;
  const tx = [];
  const add = (k) => tx.push({ id: 50000 + k, date: day(Math.floor(k / 3)), payee: k % 5 === 0 ? 'Grocer' : `Shop ${k % 11}`, original_name: `SHOP ${k}`, amount: (5 + (k % 40)).toFixed(4), currency: 'eur', to_base: 5 + (k % 40), category_id: k % 2 ? 801 : 802, category_group_id: 800, is_income: k % 30 === 0, exclude_from_budget: false, exclude_from_totals: false, status: k % 9 === 0 ? 'uncleared' : 'cleared', notes: null, recurring_id: null, parent_id: null, has_children: false, group_id: null, is_group: false, asset_id: k % 4 === 0 ? 61 : null, plaid_account_id: k % 4 ? 71 : null, external_id: null, tags: k % 6 === 0 ? [{ id: 9, name: 'Holiday' }] : [], created_at: `${day(Math.floor(k / 3))}T12:00:00.000Z`, updated_at: `${day(Math.floor(k / 3))}T12:00:00.000Z` });
  for (let k = 0; k < 900; k += 1) add(k);
  const categories = [{ id: 800, name: 'Food', description: null, is_income: false, exclude_from_budget: false, exclude_from_totals: false, archived: false, archived_on: null, is_group: true, group_id: null, order: 0, created_at: '2025-12-01T00:00:00.000Z', updated_at: '2025-12-01T00:00:00.000Z' }, ...[801, 802].map((id, i) => ({ id, name: i ? 'Restaurants' : 'Groceries', description: null, is_income: false, exclude_from_budget: false, exclude_from_totals: false, archived: false, archived_on: null, is_group: false, group_id: 800, order: i + 1, created_at: '2025-12-01T00:00:00.000Z', updated_at: '2025-12-01T00:00:00.000Z' }))];
  const tags = [{ id: 9, name: 'Holiday', description: 'Trips', archived: false }, { id: 10, name: 'Work', description: null, archived: true }];
  const assets = [{ id: 61, type_name: 'cash', subtype_name: 'physical cash', name: 'Wallet', display_name: null, balance: '120.5000', balance_as_of: '2026-12-01T00:00:00.000Z', currency: 'eur', institution_name: null, exclude_transactions: false, closed_on: null, created_at: '2025-12-01T00:00:00.000Z' }];
  const plaid = [{ id: 71, date_linked: '2025-12-01', name: 'Checking', display_name: 'Main checking', type: 'depository', subtype: 'checking', mask: '1234', institution_name: 'Example Bank', status: 'active', balance: '2500.1200', currency: 'eur', limit: null, balance_last_update: '2026-12-26T08:00:00.000Z' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'Access token does not exist.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === `${P}/me`) return { json: { user_name: 'Ana', user_email: 'ana@example.test', user_id: 1, account_id: 2, budget_name: 'Home', api_key_label: 'warehouse' } };
    if (req.path === `${P}/categories`) return { json: { categories } };
    if (req.path === `${P}/tags`) return { json: tags };
    if (req.path === `${P}/assets`) return { json: { assets } };
    if (req.path === `${P}/plaid_accounts`) return { json: { plaid_accounts: plaid } };
    if (req.path !== `${P}/transactions`) return { status: 404, json: { error: 'Not found' } };
    const from = req.query.get('start_date');
    const to = req.query.get('end_date');
    if (!!from !== !!to) return { status: 400, json: { error: 'Both start_date and end_date must be specified.' } };
    const all = tx.filter((t) => !from || (t.date >= from && t.date <= to));
    const limit = Number(req.query.get('limit') || 1000);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { transactions: all.slice(offset, offset + limit), has_more: offset + limit < all.length } };
  };
  return { token: TOKEN, handler, advance: () => { add(900); tx[870].notes = 'Split with Ivo'; tx[870].updated_at = '2026-12-01T09:00:00.000Z'; } };
};

module.exports = { createLunchMoneyApi, ORIGIN };
