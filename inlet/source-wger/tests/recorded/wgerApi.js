'use strict';
// Recorded wger REST API v2 for the tests, written by hand in the shape of
// wger's API documentation (wger.de/api/v2/schema/ui); NOT captured from a
// real account. Every value in it is made up.
//
// Authorization: Token <key>. Lists page with limit and offset and give
// count, next and previous links. Decimals come as text.

const ORIGIN = 'https://wger.example.com';
const KEY = 'wger_recorded';

const createWgerApi = () => {
  let calls = 0;
  const day = (k) => new Date(Date.parse('2026-06-01T00:00:00Z') + k * 86400000).toISOString().slice(0, 10);
  const weight = (k) => ({ id: k, date: `${day(k)}T07:00:00Z`, weight: (80 - k / 20).toFixed(2) });
  const lists = {
    '/api/v2/weightentry/': Array.from({ length: 101 }, (_, k) => weight(k + 1)),
    '/api/v2/workoutsession/': [{ id: 1, routine: 3, day: 7, date: day(1), notes: 'Felt strong.', impression: '3', time_start: '18:00:00', time_end: '19:00:00' }],
    '/api/v2/workoutlog/': [{ id: 1, date: `${day(1)}T18:10:00Z`, session: 1, routine: 3, iteration: 1, exercise: 73, slot_entry: 5, repetitions: '8.00', repetitions_target: '8.00', repetitions_unit: 1, weight: '60.00', weight_target: '60.00', weight_unit: 1, rir: '2', rir_target: '2', rest: 90, rest_target: 90 }],
    '/api/v2/nutritionplan/': [{ id: 1, creation_date: day(0), description: 'Cut', only_logging: false, goal_energy: 2200, goal_protein: 160, goal_carbohydrates: 220, goal_fat: 70, goal_fiber: null }],
    '/api/v2/nutritiondiary/': [{ id: 1, plan: 1, meal: 2, ingredient: 9001, weight_unit: null, datetime: `${day(1)}T12:30:00Z`, amount: '150.00' }],
    '/api/v2/measurement-category/': [{ id: 1, name: 'Waist', unit: 'cm' }],
    '/api/v2/measurement/': [{ id: 1, category: 1, date: day(1), value: '84.50', notes: '' }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const rows = lists[req.path];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const l = Number(req.query.get('limit') || 20); const o = Number(req.query.get('offset') || 0);
    const link = (n) => `${ORIGIN}${req.path}?limit=${l}&offset=${n}&ordering=id`;
    return { json: { count: rows.length, next: o + l < rows.length ? link(o + l) : null, previous: o > 0 ? link(Math.max(0, o - l)) : null, results: rows.slice(o, o + l) } };
  };
  const advance = () => { lists['/api/v2/weightentry/'].push(weight(102)); lists['/api/v2/measurement/'].push({ id: 2, category: 1, date: day(9), value: '84.00', notes: null }); };
  return { handler, key: KEY, advance };
};

module.exports = { createWgerApi, ORIGIN };
