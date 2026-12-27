'use strict';
// Recorded changedetection.io API v1 for the tests, written by hand in the
// shape of its API documentation (changedetection.io/docs/api_v1); NOT
// captured from a real server. Every address and ID in it is made up.
//
// x-api-key header. Watches and tags come as objects keyed by UUID, a watch's
// history as an object of Unix time to snapshot path.

const ORIGIN = 'https://cd.example.com';
const KEY = 'cd_recorded';

const createChangedetectionApi = () => {
  let calls = 0;
  const base = Date.parse('2026-10-01T08:00:00Z') / 1000;
  const id = (k) => `0000000${k}-aaaa-4bbb-8ccc-dddddddddddd`;
  const watches = { [id(1)]: { url: 'https://example.org/prices', title: 'Prices', last_checked: base + 600, last_changed: base + 300, last_error: false, viewed: true, link: 'https://example.org/prices' }, [id(2)]: { url: 'https://example.org/jobs', title: null, last_checked: base + 600, last_changed: 0, last_error: 'Got 404', viewed: false, link: 'https://example.org/jobs' } };
  const tags = { [id(9)]: { title: 'Shopping', uuid: id(9), date_created: base, notification_muted: false, notification_urls: [] } };
  const history = { [id(1)]: { [base + 100]: `/datastore/${id(1)}/a.txt`, [base + 300]: `/datastore/${id(1)}/b.txt` }, [id(2)]: {} };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { message: 'Invalid access - API key invalid.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'slow down' } };
    if (req.path === '/api/v1/systeminfo') return { json: { watch_count: Object.keys(watches).length, tag_count: 1, uptime: 3600.5, version: '0.47.03', queue_size: 0, overdue_watches: [] } };
    if (req.path === '/api/v1/watch') return { json: watches };
    if (req.path === '/api/v1/tags') return { json: tags };
    const m = req.path.match(/^\/api\/v1\/watch\/([^/]+)\/history$/);
    if (m && history[m[1]]) return { json: history[m[1]] };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { watches[id(3)] = { url: 'https://example.org/news', title: 'News', last_checked: base + 900, last_changed: base + 900, last_error: false, viewed: false }; history[id(3)] = { [base + 900]: `/datastore/${id(3)}/a.txt` }; history[id(1)][base + 800] = `/datastore/${id(1)}/c.txt`; };
  return { handler, key: KEY, advance, id };
};

module.exports = { createChangedetectionApi, ORIGIN };
