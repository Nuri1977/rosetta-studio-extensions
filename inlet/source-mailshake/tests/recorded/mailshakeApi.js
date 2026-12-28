'use strict';
// Recorded Mailshake API (2017-04-01) for the tests, written by hand in the
// shape of Mailshake's API documentation (api-docs.mailshake.com); NOT
// captured from a real team. Every name in it is made up.
//
// Bearer API key on api.mailshake.com/2017-04-01. Lists take perPage (at most
// 100) and nextToken, and answer { nextToken, results }; nextToken is null on
// the last page. Activity lists come newest first and take since, a UTC time
// written "2026-01-01 10:00:00". Errors are { error }; one 429 on the way.

const ORIGIN = 'https://api.mailshake.com';
const KEY = 'mailshake_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createMailshakeApi = () => {
  let calls = 0;
  const campaigns = [1, 2, 3].map((k) => ({ object: 'campaign', id: 10 + k, title: `Outreach ${k}`, created: iso(T0 - 30 * 24 * H), archived: k === 3, isArchived: k === 3, isPaused: k === 2, trackOpens: true, trackLinks: k !== 1, url: `https://mailshake.com/app/#/campaigns/${10 + k}`, sender: { object: 'sender', id: 's1', emailAddress: 'ana@acme.example', fromName: 'Ana' }, messages: [{ object: 'message', id: 100 + k, type: 'initial', subject: 'Hello' }] }));
  const recipient = (k) => ({ object: 'recipient', id: 5000 + k, emailAddress: `lead${k}@example.com`, fullName: `Lead ${k}`, created: iso(T0) });
  const camp = (k) => ({ object: 'campaign', id: 10 + (k % 3) + 1, title: `Outreach ${(k % 3) + 1}` });
  const parent = (k) => ({ object: 'sent-message', id: 7000 + k, type: 'campaign-message' });
  const act = { opens: [], clicks: [], replies: [] };
  const addOpen = (k) => act.opens.push({ object: 'open', id: 1000 + k, actionDate: iso(T0 + k * 6 * H), isDuplicate: k % 5 === 4, recipient: recipient(k), campaign: camp(k), parent: parent(k) });
  for (let k = 0; k < 160; k += 1) addOpen(k);
  for (let k = 0; k < 30; k += 1) act.clicks.push({ object: 'click', id: 2000 + k, link: `https://acme.example/p/${k % 3}`, actionDate: iso(T0 + k * 12 * H), isDuplicate: false, recipient: recipient(k), campaign: camp(k), parent: parent(k) });
  for (let k = 0; k < 8; k += 1) act.replies.push({ object: 'reply', id: 3000 + k, type: k === 7 ? 'out-of-office' : 'reply', subject: 'Re: Hello', plainTextBody: `Thanks, reply ${k}`, actionDate: iso(T0 + k * 24 * H), isDuplicate: false, recipient: recipient(k), campaign: camp(k), parent: parent(k) });
  const page = (rows, q) => {
    const per = Math.min(Number(q.get('perPage') || 25), 100);
    const off = Number(q.get('nextToken') || 0);
    const chunk = rows.slice(off, off + per);
    return { json: { nextToken: off + per < rows.length ? String(off + per) : null, results: chunk } };
  };
  const activity = (name, q) => {
    const since = q.get('since') ? Date.parse(`${q.get('since').replace(' ', 'T')}Z`) : 0;
    const rows = act[name].filter((r) => Date.parse(r.actionDate) > since).sort((a, b) => b.actionDate.localeCompare(a.actionDate));
    return page(rows, q);
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Invalid API key', code: 'invalid_api_key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limited', code: 'limit_reached' } };
    const p = req.path.replace('/2017-04-01/', '');
    if (p === 'me') return { json: { object: 'me', user: { object: 'user', id: 1, emailAddress: 'ana@acme.example', fullName: 'Ana' } } };
    if (p === 'campaigns/list') return page(campaigns, req.query);
    const m = p.match(/^activity\/(opens|clicks|replies)$/);
    if (m) return activity(m[1], req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addOpen(160); campaigns[0].title = 'Outreach 1, renamed'; } };
};

module.exports = { createMailshakeApi, ORIGIN };
