'use strict';
// Recorded Dub API for the tests, written by hand in the shape of Dub's API
// reference (dub.co/docs/api-reference); NOT captured from a real account.
// Every name and number in it is made up.
//
// API key (Authorization: Bearer dub_...) on https://api.dub.co. Lists take
// page and pageSize (up to 100) and answer a bare list. Errors are
// { error: { code, message, doc_url } }; one 429.

const ORIGIN = 'https://api.dub.co';
const KEY = 'dub_recorded_key';

const createDubApi = () => {
  let calls = 0;
  const lists = {
    links: [],
    domains: [{ id: 'dom_1', slug: 'go.example.com', verified: true, primary: true, archived: false, placeholder: 'https://example.com/landing', expiredUrl: null, notFoundUrl: 'https://example.com/404', createdAt: '2026-01-02T10:00:00.000Z', updatedAt: '2026-01-02T10:00:00.000Z' }],
    tags: [{ id: 'tag_1', name: 'spring', color: 'green' }, { id: 'tag_2', name: 'partners', color: 'blue' }],
  };
  const add = (k) => lists.links.push({ id: `link_${String(k).padStart(4, '0')}`, domain: 'go.example.com', key: `p${k}`, url: `https://shop.example.com/p/${k}`, shortLink: `https://go.example.com/p${k}`, title: `Product ${k}`, archived: k % 25 === 0, expiresAt: null, externalId: null, folderId: null, tags: k % 2 ? [{ id: 'tag_1', name: 'spring', color: 'green' }] : [], clicks: k * 3, leads: k % 4, sales: k % 7 === 0 ? 1 : 0, saleAmount: k % 7 === 0 ? 1999 : 0, lastClicked: '2026-02-01T09:00:00.000Z', userId: 'user_1', workspaceId: 'ws_1', createdAt: '2026-01-05T10:00:00.000Z', updatedAt: '2026-01-06T10:00:00.000Z' });
  for (let k = 0; k < 250; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: { code: 'unauthorized', message: 'Unauthorized: Invalid API key.', doc_url: 'https://dub.co/docs/api-reference/errors#unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'rate_limit_exceeded', message: 'Too many requests.' } } };
    const list = lists[req.path.slice(1)];
    if (!list) return { status: 404, json: { error: { code: 'not_found', message: 'Not found.' } } };
    const size = Number(req.query.get('pageSize') || 100);
    const p = Number(req.query.get('page') || 1);
    return { json: list.slice((p - 1) * size, p * size) };
  };
  return { key: KEY, handler, advance: () => add(250) };
};

module.exports = { createDubApi, ORIGIN };
