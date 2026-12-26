'use strict';
// Recorded Tempo API for the tests, written by hand in the shape of the Tempo
// REST API 4 documentation (apidocs.tempo.io, help.tempo.io); NOT captured from
// a real instance. Every name and number in it is made up.
//
// API token (Authorization: Bearer <token>) on https://api.tempo.io/4. Lists
// take offset and limit and answer { self, metadata: { count, offset, limit,
// next, previous }, results: [...] }; next is a full link. Worklogs take
// updatedFrom (a day). Errors are { errors: [{ message }] }; one 429.

const ORIGIN = 'https://api.tempo.io';
const KEY = 'recorded_tempo_token';

const createTempoApi = () => {
  let calls = 0;
  const lists = {
    worklogs: [],
    teams: [{ id: 4, name: 'Platform', summary: 'Backend team', lead: { accountId: '5b10a2844c20165700ede21g' }, program: { id: 2 }, administrative: false }],
    accounts: [{ id: 7, key: 'ACME', name: 'Acme support', status: 'OPEN', global: false, monthlyBudget: 120, lead: { accountId: '5b10a2844c20165700ede21g' }, customer: { key: 'ACM', name: 'Acme' }, category: { key: 'BILL', name: 'Billable' } }],
  };
  const add = (k, updated) => lists.worklogs.push({ self: `${ORIGIN}/4/worklogs/${100 + k}`, tempoWorklogId: 100 + k, issue: { self: 'https://example.atlassian.net/rest/api/2/issue/10011', id: 10011 + (k % 7) }, timeSpentSeconds: 3600, billableSeconds: k % 3 ? 3600 : 0, startDate: '2026-01-05', startTime: '09:00:00', startDateTimeUtc: '2026-01-05T08:00:00Z', description: `Work ${k}`, createdAt: '2026-01-05T17:00:00Z', updatedAt: updated, author: { self: 'https://example.atlassian.net/rest/api/2/user?accountId=5b10a2844c20165700ede21g', accountId: '5b10a2844c20165700ede21g' }, attributes: { self: `${ORIGIN}/4/worklogs/${100 + k}/work-attribute-values`, values: [] } });
  for (let k = 0; k < 2150; k += 1) add(k, `2026-01-${String(5 + Math.floor(k / 100)).padStart(2, '0')}T17:00:00Z`);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ message: 'Invalid token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests' }] } };
    const name = req.path.replace('/4/', '');
    let list = lists[name];
    if (!list) return { status: 404, json: { errors: [{ message: 'Not found' }] } };
    const limit = Number(req.query.get('limit') || 50);
    if (limit > 5000) return { status: 400, json: { errors: [{ message: 'limit must be 5000 or less' }] } };
    const offset = Number(req.query.get('offset') || 0);
    const from = req.query.get('updatedFrom');
    if (name === 'worklogs' && from) list = list.filter((w) => w.updatedAt.slice(0, 10) >= from);
    const results = list.slice(offset, offset + limit);
    const q = new URLSearchParams(req.query); q.set('offset', String(offset + limit));
    const next = offset + limit < list.length ? `${ORIGIN}${req.path}?${q}` : undefined;
    return { json: { self: `${ORIGIN}${req.path}`, metadata: { count: results.length, offset, limit, ...(next ? { next } : {}) }, results } };
  };
  return { key: KEY, handler, advance: () => add(2150, '2026-01-30T08:00:00Z') };
};

module.exports = { createTempoApi, ORIGIN };
