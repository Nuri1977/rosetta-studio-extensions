'use strict';
// Recorded YNAB API for the tests, written by hand in the shape of YNAB's API
// v1 documentation (api.ynab.com); NOT captured from a real account. Every
// name in it is made up.
//
// Bearer personal access token on api.ynab.com/v1. Every answer is
// { data: { ... } }: /budgets, and per budget (an ID or last-used) /settings,
// /accounts, /categories (groups with their categories), /payees, /months and
// /transactions, which takes since_date (YYYY-MM-DD). Amounts are milliunits.
// A refused token answers 401 { error: { id, name, detail } }.

const ORIGIN = 'https://api.ynab.com';
const TOKEN = 'ynab_recorded_token';
const BUDGET = 'b-7f3c';
const day = (d) => new Date(Date.UTC(2026, 0, 1) + d * 86400000).toISOString().slice(0, 10);

const createYnabApi = () => {
  let calls = 0;
  const tx = [];
  const add = (k) => tx.push({ id: `t-${k}`, date: day(Math.floor(k / 2)), amount: k % 25 === 0 ? 1500000 : -(1000 + k * 10), memo: null, cleared: k % 7 ? 'cleared' : 'uncleared', approved: true, flag_color: k % 13 === 0 ? 'red' : null, account_id: 'a-1', account_name: 'Checking', payee_id: `p-${k % 3}`, payee_name: ['Grocer', 'Cafe', 'Employer'][k % 3], category_id: k % 25 === 0 ? 'c-inflow' : 'c-food', category_name: k % 25 === 0 ? 'Inflow: Ready to Assign' : 'Groceries', transfer_account_id: null, transfer_transaction_id: null, matched_transaction_id: null, import_id: null, import_payee_name: null, debt_transaction_type: null, deleted: false, subtransactions: [] });
  for (let k = 0; k < 400; k += 1) add(k);
  const groups = [{ id: 'g-1', name: 'Bills', hidden: false, deleted: false, categories: [{ id: 'c-rent', category_group_id: 'g-1', category_group_name: 'Bills', name: 'Rent', hidden: false, note: null, budgeted: 800000, activity: -800000, balance: 0, goal_type: 'NEED', goal_target: 800000, goal_percentage_complete: 100, deleted: false }] }, { id: 'g-2', name: 'Everyday', hidden: false, deleted: false, categories: [{ id: 'c-food', category_group_id: 'g-2', category_group_name: 'Everyday', name: 'Groceries', hidden: false, note: 'Weekly shop', budgeted: 400000, activity: -350500, balance: 49500, goal_type: null, goal_target: 0, goal_percentage_complete: null, deleted: false }, { id: 'c-fun', category_group_id: 'g-2', category_group_name: 'Everyday', name: 'Fun', hidden: true, note: null, budgeted: 0, activity: 0, balance: 0, goal_type: null, goal_target: 0, goal_percentage_complete: null, deleted: false }] }];
  const months = [0, 1, 2].map((m) => ({ month: `2026-0${m + 1}-01`, note: null, income: 3000000, budgeted: 2800000, activity: -2500000, to_be_budgeted: 200000, age_of_money: 20 + m, deleted: false }));
  const data = {
    accounts: { accounts: [{ id: 'a-1', name: 'Checking', type: 'checking', on_budget: true, closed: false, note: null, balance: 2500000, cleared_balance: 2400000, uncleared_balance: 100000, transfer_payee_id: 'p-t1', direct_import_linked: false, direct_import_in_error: false, last_reconciled_at: '2026-06-30T10:00:00.000Z', deleted: false }, { id: 'a-2', name: 'Savings', type: 'savings', on_budget: true, closed: false, note: null, balance: 9000000, cleared_balance: 9000000, uncleared_balance: 0, transfer_payee_id: 'p-t2', direct_import_linked: false, direct_import_in_error: false, last_reconciled_at: null, deleted: false }], server_knowledge: 10 },
    categories: { category_groups: groups, server_knowledge: 10 },
    payees: { payees: [{ id: 'p-0', name: 'Grocer', transfer_account_id: null, deleted: false }, { id: 'p-1', name: 'Cafe', transfer_account_id: null, deleted: false }, { id: 'p-2', name: 'Employer', transfer_account_id: null, deleted: false }, { id: 'p-t2', name: 'Transfer : Savings', transfer_account_id: 'a-2', deleted: false }], server_knowledge: 10 },
    months: { months, server_knowledge: 10 },
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { id: '401', name: 'unauthorized', detail: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { id: '429', name: 'too_many_requests', detail: 'Too many requests' } } };
    if (req.path === '/v1/budgets') return { json: { data: { budgets: [{ id: BUDGET, name: 'Home', last_modified_on: '2026-07-19T08:00:00.000Z', first_month: '2026-01-01', last_month: '2026-07-01', date_format: { format: 'DD.MM.YYYY' }, currency_format: { iso_code: 'EUR', decimal_digits: 2 } }], default_budget: null } } };
    const m = req.path.match(/^\/v1\/budgets\/([^/]+)\/(\w+)$/);
    if (!m || (m[1] !== BUDGET && m[1] !== 'last-used')) return { status: 404, json: { error: { id: '404.2', name: 'resource_not_found', detail: 'Resource not found' } } };
    if (m[2] === 'settings') return { json: { data: { settings: { date_format: { format: 'DD.MM.YYYY' }, currency_format: { iso_code: 'EUR' } } } } };
    if (m[2] === 'transactions') {
      const since = req.query.get('since_date');
      return { json: { data: { transactions: tx.filter((t) => !since || t.date >= since), server_knowledge: 11 } } };
    }
    if (data[m[2]]) return { json: { data: data[m[2]] } };
    return { status: 404, json: { error: { id: '404.1', name: 'not_found', detail: 'Not found' } } };
  };
  return { token: TOKEN, handler, advance: () => { add(400); tx[360].memo = 'Birthday cake'; tx[360].amount = -42000; } };
};

module.exports = { createYnabApi, ORIGIN };
