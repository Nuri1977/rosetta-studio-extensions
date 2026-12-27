'use strict';
// Recorded Bonusly API (v1) for the tests, written by hand in the shape of
// Bonusly's API documentation (bonus.ly/api); NOT captured from a real
// company. Every name in it is made up.
//
// Bearer access token on bonus.ly/api/v1. Lists take limit (at most 100) and
// skip, and answer { success: true, result: [...] }; bonuses take start_time.
// Errors are { success: false, message }; one 429 on the way.

const ORIGIN = 'https://bonus.ly';
const TOKEN = 'bonusly_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createBonuslyApi = () => {
  let calls = 0;
  const user = (k) => ({ id: `u${k}`, username: `kim${k}`, display_name: `Kim ${k}`, short_name: 'Kim', first_name: 'Kim', last_name: `${k}`, email: `kim${k}@co.example`, status: k === 9 ? 'archived' : 'active', user_mode: 'normal', department: 'Ops', location: 'Remote', country: 'US', time_zone: 'UTC', manager_email: null, hired_on: '2024-03-01', can_give: true, can_receive: true, earning_balance: 120, giving_balance: 50, last_active_at: iso(T0), created_at: iso(T0) });
  const users = [];
  for (let k = 1; k <= 9; k += 1) users.push(user(k));
  const bonuses = [];
  const addBonus = (k) => bonuses.unshift({ id: `b${k}`, created_at: iso(T0 + k * H), reason: `+10 @kim2 for the launch #teamwork`, reason_html: '', amount: 10, amount_with_currency: '10 points', value: 'teamwork', hashtag: '#teamwork', via: 'web', parent_bonus_id: null, child_count: 0, family_amount: 10, giver: { id: 'u1', email: 'kim1@co.example', display_name: 'Kim 1' }, receivers: [{ id: 'u2' }, ...(k % 4 ? [] : [{ id: 'u3' }])] });
  for (let k = 0; k < 210; k += 1) addBonus(k);
  const redemptions = [1, 2].map((k) => ({ id: `r${k}`, created_at: iso(T0 + k * H), amount: 500, status: 'fulfilled', user: { id: 'u2', email: 'kim2@co.example' }, reward: { name: 'Coffee card', type: 'gift_card' } }));
  const lists = { '/api/v1/bonuses': bonuses, '/api/v1/users': users, '/api/v1/redemptions': redemptions };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { success: false, message: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, message: 'Rate limit exceeded' } };
    if (req.path === '/api/v1/users/me') return { json: { success: true, result: users[0] } };
    let rows = lists[req.path];
    if (!rows) return { status: 404, json: { success: false, message: 'Not found' } };
    const st = req.query.get('start_time');
    if (st) rows = rows.filter((b) => b.created_at >= st);
    const limit = Math.min(Number(req.query.get('limit') || 20), 100);
    const skip = Number(req.query.get('skip') || 0);
    return { json: { success: true, result: rows.slice(skip, skip + limit) } };
  };
  return { token: TOKEN, handler, advance: () => { addBonus(210); users[1].display_name = 'Kim Renamed'; } };
};

module.exports = { createBonuslyApi, ORIGIN };
