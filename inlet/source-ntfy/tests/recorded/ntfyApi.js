'use strict';
// Recorded ntfy server for the tests, written by hand in the shape of ntfy's
// documentation (docs.ntfy.sh/subscribe/api, JSON stream and polling); NOT
// captured from a real server. Every topic and message in it is made up.
//
// Bearer access token. GET /<topic>/json?poll=1&since=<all|unix time>
// answers with newline-delimited JSON, one message a line, oldest first.

const ORIGIN = 'https://ntfy.example.com';
const TOKEN = 'tk_recorded';

const createNtfyApi = () => {
  let calls = 0;
  const msg = (topic, k) => ({ id: `${topic.slice(0, 3)}${String(k).padStart(9, '0')}`, time: 1790000000 + k * 60, expires: 1790043200 + k * 60, event: 'message', topic, title: k === 1 ? 'Backup done' : undefined, message: `${topic} message ${k}`, priority: k === 2 ? 5 : 3, tags: k === 2 ? ['warning'] : undefined, click: undefined });
  const topics = { backups: [msg('backups', 1), msg('backups', 2)], alerts: Array.from({ length: 3 }, (_, k) => msg('alerts', k + 1)) };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 403, json: { code: 40301, http: 403, error: 'forbidden' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 42901, http: 429, error: 'limit reached: too many requests' } };
    const m = req.path.match(/^\/([^/]+)\/json$/);
    if (!m || req.query.get('poll') !== '1') return { status: 404, json: { code: 40401, http: 404, error: 'page not found' } };
    const since = req.query.get('since') || 'all';
    let rows = topics[decodeURIComponent(m[1])] || [];
    if (since !== 'all' && /^\d+$/.test(since)) rows = rows.filter((r) => r.time >= Number(since));
    if (since === '1m') rows = [];
    return { text: rows.map((r) => `${JSON.stringify(r)}\n`).join(''), headers: { 'content-type': 'application/x-ndjson; charset=utf-8' } };
  };
  const advance = () => { topics.alerts.push(msg('alerts', 4)); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createNtfyApi, ORIGIN };
