'use strict';
// Recorded SendPulse answers for the tests, written by hand in the shape of
// SendPulse's REST API documentation (sendpulse.com/integrations/api); NOT
// captured from a real account. Every name in it is made up.
//
// The ID and secret are swapped for a Bearer token at /oauth/access_token.
// Lists are plain arrays paged with limit (up to 100) and offset. Errors are
// { error_code, message }; one 429 on the way.

const ORIGIN = 'https://api.sendpulse.com';
const ID = 'sp_recorded_id';
const SECRET = 'sp_recorded_secret';
const TOKEN = 'sp_access_token_1';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const when = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createSendpulseApi = () => {
  let calls = 0;
  const books = [];
  const emails = {};
  for (let k = 1; k <= 3; k += 1) {
    books.push({ id: 400 + k, name: `Book ${k}`, all_email_qty: k * 90, active_email_qty: k * 80, inactive_email_qty: k * 10, creationdate: when(T0 - k * H * 24), status: 0, status_explain: 'Active' });
    emails[400 + k] = [];
    for (let j = 1; j <= k * 90; j += 1) emails[400 + k].push({ email: `p${j}@mail.example`, status: j % 9 ? 0 : 1, status_explain: j % 9 ? 'New' : 'Unsubscribed', variables: { name: `P ${j}` } });
  }
  const campaigns = [];
  for (let k = 1; k <= 140; k += 1) campaigns.push({ id: 7000 + k, name: `Campaign ${k}`, message: { sender_name: 'Pulse', sender_email: 'pulse@mail.example', subject: `Hi ${k}`, body: '<p>hi</p>', attachments: '', list_id: 401 }, status: k > 135 ? 13 : 3, all_email_qty: 90, tariff_email_qty: 90, paid_email_qty: 0, overdraft_price: 0, company_price: 0, overdraft_currency: 'USD', send_date: when(T0 - k * H) });
  const senders = [{ name: 'Pulse', email: 'pulse@mail.example', status: 'Active' }, { name: 'News', email: 'news@mail.example', status: 'Active' }];
  const page = (rows, q) => {
    const lim = Math.min(Number(q.get('limit') || 100), 100);
    const off = Number(q.get('offset') || 0);
    return { json: rows.slice(off, off + lim) };
  };
  const handler = (req) => {
    if (req.path === '/oauth/access_token') {
      if (req.method === 'POST' && req.body.grant_type === 'client_credentials' && req.body.client_id === ID && req.body.client_secret === SECRET) return { json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 3600 } };
      return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed', message: 'Client authentication failed' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error_code: 401, message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_code: 429, message: 'Too Many Requests' } };
    if (req.path === '/addressbooks') return page(books, req.query);
    const m = req.path.match(/^\/addressbooks\/(\d+)\/emails$/);
    if (m && emails[m[1]]) return page(emails[m[1]], req.query);
    if (req.path === '/campaigns') return page(campaigns, req.query);
    if (req.path === '/senders') return page(senders, req.query);
    return { status: 404, json: { error_code: 404, message: 'Not found' } };
  };
  const advance = () => {
    emails[401].push({ email: 'new@mail.example', status: 0, status_explain: 'New', variables: {} });
    emails[401][0].status_explain = 'Unsubscribed';
    books[0].all_email_qty += 1;
    campaigns[139].status = 3;
  };
  return { id: ID, key: SECRET, handler, advance };
};

module.exports = { createSendpulseApi, ORIGIN };
