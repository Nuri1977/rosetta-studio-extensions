'use strict';
// Recorded Streak API for the tests, written by hand in the shape of Streak's
// API documentation (streak.readme.io); NOT captured from a real account.
// Every name and address in it is made up.
//
// Basic sign-in with the key as user name. Pipelines come as an array, boxes
// as an array paged by page (from 0) and limit; v2 lists are { results }.
// Times are milliseconds since 1970. Errors are { success, error }; one 429.

const ORIGIN = 'https://api.streak.com';
const KEY = 'streak_recorded';
const HOUR = 3600 * 1000;

const createStreakApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const pipeline = (k) => ({ pipelineKey: `pl${k}`, name: `Pipeline ${k}`, description: '', creatorKey: 'u1', teamKey: 't1', orgWide: k === 1, creationTimestamp: T0 + k * HOUR, lastUpdatedTimestamp: T0 + (k + 1) * HOUR, stageOrder: ['5001', '5002'], stages: { 5001: { name: 'Lead', key: '5001' }, 5002: { name: 'Won', key: '5002' } }, fields: [{ key: '1001', name: 'Value', type: 'TEXT_INPUT' }] });
  const pipelines = [pipeline(1), pipeline(2)];
  const box = (p, k) => ({ boxKey: `${p}-b${k}`, pipelineKey: p, name: `Deal ${k}`, notes: k % 2 ? 'Call back' : '', stageKey: k % 3 ? '5001' : '5002', creatorKey: 'u1', creationTimestamp: T0 + k * HOUR, lastUpdatedTimestamp: T0 + (k + 2) * HOUR, lastStageChangeTimestamp: T0 + (k + 1) * HOUR, totalNumberOfEmails: k, totalNumberOfSentEmails: Math.floor(k / 2), followerCount: 1, assignedToSharingEntries: [{ email: 'rep@example.com' }], fields: { 1001: String(100 * k) } });
  const boxes = { pl1: Array.from({ length: 130 }, (_, k) => box('pl1', k + 1)), pl2: [box('pl2', 1)] };
  const task = (b, k, done) => ({ key: `${b}-t${k}`, boxKey: b, text: `Follow up ${k}`, status: done ? 'DONE' : 'NOT_DONE', creatorKey: 'u1', dueDate: T0 + 30 * HOUR, creationDate: T0 + k * HOUR, assignedToSharingEntries: [] });
  const tasks = { 'pl1-b1': [task('pl1-b1', 1, true), task('pl1-b1', 2, false)], 'pl2-b1': [task('pl2-b1', 1, false)] };
  const teams = [{ key: 't1', name: 'Sales', creationDate: T0, members: [{ email: 'rep@example.com', role: 'ADMIN' }] }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { success: false, error: 'Authentication failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, error: 'Too many requests' } };
    if (req.path === '/api/v1/users/me') return { json: { email: 'rep@example.com', displayName: 'Sales Rep', userKey: 'u1' } };
    if (req.path === '/api/v1/pipelines') return { json: pipelines };
    if (req.path === '/api/v2/users/me/teams') return { json: { results: teams } };
    let m = req.path.match(/^\/api\/v1\/pipelines\/(\w+)\/boxes$/);
    if (m && boxes[m[1]]) { const limit = Number(req.query.get('limit') || 100); const p = Number(req.query.get('page') || 0); return { json: boxes[m[1]].slice(p * limit, (p + 1) * limit) }; }
    m = req.path.match(/^\/api\/v2\/boxes\/([\w-]+)\/tasks$/);
    if (m) return { json: { results: tasks[m[1]] || [] } };
    return { status: 404, json: { success: false, error: 'Not found' } };
  };
  return { handler, token: KEY, advance: () => tasks['pl1-b1'].push(task('pl1-b1', 3, false)) };
};

module.exports = { createStreakApi, ORIGIN };
