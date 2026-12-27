'use strict';
// Recorded RescueTime API for the tests, written by hand in the shape of
// RescueTime's API documentation (rescuetime.com/apidoc); NOT captured from a
// real account. Every name in it is made up.
//
// The key goes in the `key` query parameter. /anapi/daily_summary_feed answers
// a plain array; /anapi/data (format=json, perspective=interval) answers
// { notes, row_headers, rows } with each row a list, and takes restrict_kind,
// restrict_begin and restrict_end (days, both included). Days here are counted
// back from today, so the first sync's 30 days hold them all.

const ORIGIN = 'https://www.rescuetime.com';
const KEY = 'rescuetime_recorded_key';
const DAY = 86400000;
const day = (k) => new Date(Date.now() - k * DAY).toISOString().slice(0, 10);
const APPS = [['slack.com', 'General Communication & Scheduling', 0], ['vscode', 'Software Development', 2], ['youtube.com', 'Video', -2]];

const createRescueTimeApi = () => {
  let calls = 0;
  const rows = { activity: [], category: [] };
  const add = (k, apps) => apps.forEach(([name, cat, p], i) => {
    rows.activity.push([`${day(k)}T00:00:00`, 600 * (i + 1) + k, 1, name, cat, p]);
    rows.category.push([`${day(k)}T00:00:00`, 600 * (i + 1) + k, 1, cat]);
  });
  for (let k = 10; k >= 1; k -= 1) add(k, APPS);
  const summary = [1, 2, 3, 4, 5, 6].map((k) => ({ id: Number(day(k).replace(/-/g, '')), date: day(k), productivity_pulse: 60 + k, very_productive_percentage: 40.5, productive_percentage: 10, neutral_percentage: 20, distracting_percentage: 5, very_distracting_percentage: 24.5, all_productive_percentage: 50.5, all_distracting_percentage: 29.5, uncategorized_percentage: 0, total_hours: 6.25, very_productive_hours: 2.5, productive_hours: 0.6, neutral_hours: 1.25, distracting_hours: 0.3, very_distracting_hours: 1.6, all_productive_hours: 3.1, all_distracting_hours: 1.9, uncategorized_hours: 0, total_duration_formatted: '6h 15m' }));
  const handler = (req) => {
    if (req.query.get('key') !== KEY) return { status: 401, json: { error: 'invalid key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate limited' } };
    if (req.path === '/anapi/daily_summary_feed') return { json: summary };
    if (req.path !== '/anapi/data' || req.query.get('format') !== 'json' || req.query.get('perspective') !== 'interval') return { status: 400, json: { error: 'bad request' } };
    const kind = req.query.get('restrict_kind');
    const from = req.query.get('restrict_begin');
    const to = req.query.get('restrict_end');
    const headers = kind === 'activity' ? ['Date', 'Time Spent (seconds)', 'Number of People', 'Activity', 'Category', 'Productivity'] : ['Date', 'Time Spent (seconds)', 'Number of People', 'Category'];
    return { json: { notes: 'data is an array of arrays (rows), column names for rows in row_headers', row_headers: headers, rows: rows[kind].filter((r) => r[0].slice(0, 10) >= from && r[0].slice(0, 10) <= to) } };
  };
  return { key: KEY, handler, day, advance: () => add(0, [APPS[1]]) };
};

module.exports = { createRescueTimeApi, ORIGIN };
