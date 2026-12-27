'use strict';
// Recorded Typebot API v1 for the tests, written by hand in the shape of
// Typebot's API reference (docs.typebot.io/api-reference); NOT captured from a
// real account. Every bot and answer in it is made up.
//
// Bearer token. Workspaces and typebots come whole under "workspaces" and
// "typebots"; results come newest first under "results", with nextCursor.

const ORIGIN = 'https://typebot.example.com';
const TOKEN = 'typebot_recorded';

const createTypebotApi = () => {
  let calls = 0;
  const day = (k) => new Date(Date.UTC(2026, 11, 1) + k * 3600e3).toISOString();
  const result = (bot, k) => ({ id: `${bot}-r${k}`, createdAt: day(k), typebotId: bot, hasStarted: true, isCompleted: k % 3 !== 0, lastChatSessionId: `s${k}`, answers: [{ blockId: 'b1', content: `answer ${k}` }], variables: [{ id: 'v1', name: 'email', value: `user${k}@example.com` }] });
  const bots = [{ id: 'tb1', name: 'Lead form', icon: null, publicId: 'lead-form', folderId: null, publishedTypebotId: 'p1', isClosed: false, isArchived: false, createdAt: '2026-11-01T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z' }, { id: 'tb2', name: 'Support', icon: null, publicId: null, folderId: 'f1', publishedTypebotId: null, isClosed: false, isArchived: false, createdAt: '2026-11-02T10:00:00.000Z', updatedAt: '2026-12-21T10:00:00.000Z' }];
  const results = { tb1: Array.from({ length: 150 }, (_, i) => result('tb1', 150 - i)), tb2: [result('tb2', 5)] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'You are not authorized to access this resource', code: 'UNAUTHORIZED' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/v1/workspaces') return { json: { workspaces: [{ id: 'ws1', name: 'Acme', icon: null, plan: 'STARTER' }] } };
    if (req.path === '/api/v1/typebots') return { json: { typebots: req.query.get('workspaceId') === 'ws1' ? bots : [] } };
    const m = req.path.match(/^\/api\/v1\/typebots\/([^/]+)\/results$/);
    if (m && results[m[1]]) {
      const rows = results[m[1]];
      const limit = Number(req.query.get('limit') || 50);
      const from = req.query.get('cursor') ? rows.findIndex((r) => r.id === req.query.get('cursor')) : 0;
      const page = rows.slice(from, from + limit);
      return { json: { results: page, nextCursor: from + limit < rows.length ? rows[from + limit].id : null } };
    }
    return { status: 404, json: { message: 'Not found', code: 'NOT_FOUND' } };
  };
  const advance = () => { results.tb1.unshift(result('tb1', 151), result('tb1', 152)); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createTypebotApi, ORIGIN };
