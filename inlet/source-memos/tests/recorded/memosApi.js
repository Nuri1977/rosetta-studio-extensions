'use strict';
// Recorded Memos API (v1) for the tests, written by hand in the shape of Memos'
// API documentation (usememos.com/docs, API reference); NOT captured from a
// real server. Every name in it is made up.
//
// Bearer personal access token on <server>/api/v1. Lists take pageSize and
// pageToken and answer { memos | users, nextPageToken } (empty token on the
// last page); memos take state (NORMAL or ARCHIVED). Errors are
// { code, message }; one 429 on the way.

const ORIGIN = 'https://memos.example.com';
const KEY = 'memos_recorded_token';
const iso = (t) => new Date(t).toISOString();

const createMemosApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const memos = [];
  const add = (k, state = 'NORMAL') => memos.push({ name: `memos/m${k + 1}`, uid: `m${k + 1}`, state, creator: 'users/1', content: `Note ${k} #idea`, snippet: `Note ${k}`, visibility: k % 3 ? 'PRIVATE' : 'PUBLIC', pinned: k === 0, tags: ['idea'], parent: null, property: { hasLink: false, hasTaskList: k % 4 === 0 }, location: null, relations: [], reactions: [], attachments: [], createTime: iso(T0 + k * 60000), updateTime: iso(T0 + k * 60000), displayTime: iso(T0 + k * 60000) });
  for (let k = 0; k < 420; k += 1) add(k);
  add(420, 'ARCHIVED');
  const users = [{ name: 'users/1', role: 'HOST', username: 'ana', email: 'ana@acme.example', displayName: 'Ana', description: '', state: 'NORMAL', createTime: iso(T0), updateTime: iso(T0) }];
  const page = (key, rows, q) => {
    const size = Number(q.get('pageSize') || 50);
    const from = Number(q.get('pageToken') || 0);
    const next = from + size < rows.length ? String(from + size) : '';
    return { json: { [key]: rows.slice(from, from + size), nextPageToken: next } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 16, message: 'unauthenticated' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 8, message: 'too many requests' } };
    if (req.path === '/api/v1/memos') return page('memos', memos.filter((m) => m.state === (req.query.get('state') || 'NORMAL')), req.query);
    if (req.path === '/api/v1/users') return page('users', users, req.query);
    return { status: 404, json: { code: 5, message: 'not found' } };
  };
  return { key: KEY, handler, advance: () => { add(421); memos[1].state = 'ARCHIVED'; } };
};

module.exports = { createMemosApi, ORIGIN };
