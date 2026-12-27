'use strict';
// Recorded Splitwise API for the tests, written by hand in the shape of
// Splitwise's API v3.0 documentation (dev.splitwise.com); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer API key on secure.splitwise.com/api/v3.0. get_expenses takes limit,
// offset and updated_after and answers { expenses }, newest first; the other
// lists answer { groups }, { friends }, { categories }, get_current_user
// answers { user }. A refused key answers 401 { errors: { base: [...] } }.

const ORIGIN = 'https://secure.splitwise.com';
const KEY = 'sw_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const P = '/api/v3.0';

const createSplitwiseApi = () => {
  let calls = 0;
  const expenses = [];
  const add = (k) => expenses.push({ id: 9000 + k, group_id: k % 3 ? 70 + (k % 2) : null, friendship_id: k % 3 ? null : 501, expense_bundle_id: null, description: k % 10 === 0 ? 'Payment' : `Dinner ${k}`, details: null, payment: k % 10 === 0, repeats: false, repeat_interval: 'never', cost: `${(10 + k * 0.5).toFixed(2)}`, currency_code: k % 7 ? 'EUR' : 'USD', category: { id: k % 10 === 0 ? 1 : 13, name: k % 10 === 0 ? 'General' : 'Dining out' }, created_by: { id: 100 + (k % 2) }, users: [{ user_id: 100, paid_share: '10.0', owed_share: '5.0' }, { user_id: 101, paid_share: '0.0', owed_share: '5.0' }], repayments: [{ from: 101, to: 100, amount: '5.0' }], date: iso(T0 + k * 3600000), created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + k * 3600000), deleted_at: null });
  for (let k = 0; k < 230; k += 1) add(k);
  const user = { id: 100, first_name: 'Ana', last_name: 'Petrova', email: 'ana@example.test', registration_status: 'confirmed', default_currency: 'EUR', locale: 'en', picture: { small: 'https://example.test/a.png' } };
  const groups = [70, 71].map((id) => ({ id, name: id === 70 ? 'Flat' : 'Ski trip', group_type: id === 70 ? 'apartment' : 'trip', simplify_by_default: id === 71, whiteboard: null, members: [{ id: 100 }, { id: 101 }], original_debts: [], simplified_debts: [{ from: 101, to: 100, amount: '12.5', currency_code: 'EUR' }], updated_at: iso(T0) }));
  const friends = [{ id: 101, first_name: 'Ivo', last_name: null, email: 'ivo@example.test', registration_status: 'confirmed', balance: [{ currency_code: 'EUR', amount: '-12.5' }], groups: [{ group_id: 70, balance: [] }], updated_at: iso(T0) }];
  const categories = [{ id: 1, name: 'General', icon: 'https://example.test/g.png', subcategories: [] }, { id: 12, name: 'Food and drink', icon: 'https://example.test/f.png', subcategories: [{ id: 13, name: 'Dining out' }] }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: { base: ['Invalid API request: you are not logged in'] } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === `${P}/get_current_user`) return { json: { user } };
    if (req.path === `${P}/get_groups`) return { json: { groups } };
    if (req.path === `${P}/get_friends`) return { json: { friends } };
    if (req.path === `${P}/get_categories`) return { json: { categories } };
    if (req.path !== `${P}/get_expenses`) return { status: 404, json: { error: 'Not found' } };
    const after = req.query.get('updated_after');
    const all = expenses.filter((e) => !after || e.updated_at > after).sort((a, b) => (a.date < b.date ? 1 : -1));
    const limit = Number(req.query.get('limit') || 20);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { expenses: all.slice(offset, offset + limit) } };
  };
  return { key: KEY, handler, advance: () => { add(230); expenses[4].description = 'Dinner 4, fixed'; expenses[4].updated_at = iso(T0 + 999 * 3600000); expenses[4].deleted_at = expenses[4].updated_at; } };
};

module.exports = { createSplitwiseApi, ORIGIN };
