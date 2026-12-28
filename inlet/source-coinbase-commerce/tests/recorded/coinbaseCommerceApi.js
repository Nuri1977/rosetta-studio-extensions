'use strict';
// Recorded Coinbase Commerce answers for the tests, written by hand in the
// shape of the Coinbase Commerce API documentation (docs.cdp.coinbase.com,
// Commerce API reference); NOT captured from a real account. Every name in it
// is made up.
//
// X-CC-Api-Key and X-CC-Version headers. Lists are { pagination: { limit,
// starting_after, next_uri, total, ... }, data } and page with next_uri.
// Errors are { error: { type, message } }; one 429 on the way.

const ORIGIN = 'https://api.commerce.coinbase.com';
const KEY = 'cc-recorded-key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createCoinbaseCommerceApi = () => {
  let calls = 0;
  const charges = [];
  for (let k = 1; k <= 230; k += 1) charges.push({ id: `chg-${String(k).padStart(4, '0')}`, resource: 'charge', code: `C${k}X`, name: `Order ${k}`, description: 'Coffee beans', pricing_type: 'fixed_price', pricing: { local: { amount: `${(k * 1.5).toFixed(2)}`, currency: 'USD' }, bitcoin: { amount: '0.0001', currency: 'BTC' } }, addresses: {}, payments: [], timeline: [{ time: iso(T0 - k * H), status: 'NEW' }].concat(k % 4 ? [{ time: iso(T0 - k * H + 600000), status: 'COMPLETED' }] : []), hosted_url: `https://commerce.example/charges/C${k}X`, metadata: { order: k }, created_at: iso(T0 - k * H), expires_at: iso(T0 - k * H + H), confirmed_at: k % 4 ? iso(T0 - k * H + 600000) : null });
  const checkouts = [];
  for (let k = 1; k <= 6; k += 1) checkouts.push({ id: `ck-${k}`, resource: 'checkout', name: `Checkout ${k}`, description: 'Tip jar', pricing_type: 'fixed_price', local_price: { amount: `${k * 5}.00`, currency: 'USD' }, requested_info: ['email'] });
  const invoices = [];
  for (let k = 1; k <= 104; k += 1) invoices.push({ id: `inv-${k}`, resource: 'invoice', code: `I${k}Z`, status: k % 3 ? 'PAID' : 'OPEN', business_name: 'Bean Shop', customer_name: `Client ${k}`, customer_email: `client${k}@mail.example`, memo: null, local_price: { amount: '40.00', currency: 'EUR' }, hosted_url: `https://commerce.example/invoices/I${k}Z`, created_at: iso(T0 - k * H * 5), updated_at: iso(T0 - k * H * 4), charge: k % 3 ? { id: `chg-${String(k).padStart(4, '0')}` } : null });
  const events = [];
  for (let k = 1; k <= 312; k += 1) events.push({ id: `evt-${k}`, resource: 'event', type: k % 2 ? 'charge:created' : 'charge:confirmed', api_version: '2018-03-22', created_at: iso(T0 - k * 1800000), data: { id: `chg-${String((k % 230) + 1).padStart(4, '0')}`, code: `C${(k % 230) + 1}X`, resource: 'charge' } });
  const list = (rows, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 25), 100);
    const after = req.query.get('starting_after');
    const at = after ? rows.findIndex((r) => r.id === after) + 1 : 0;
    const data = rows.slice(at, at + limit);
    const more = at + limit < rows.length;
    return { json: { pagination: { order: 'desc', starting_after: after, ending_before: null, total: rows.length, yielded: data.length, limit, previous_uri: null, next_uri: more ? `${ORIGIN}${req.path}?limit=${limit}&starting_after=${data[data.length - 1].id}` : null, cursor_range: data.length ? [data[0].id, data[data.length - 1].id] : [] }, data } };
  };
  const handler = (req) => {
    if (req.headers['x-cc-api-key'] !== KEY) return { status: 401, json: { error: { type: 'authorization_error', message: 'No such API key.' } } };
    if (req.headers['x-cc-version'] !== '2018-03-22') return { status: 400, json: { error: { type: 'invalid_request', message: 'Missing X-CC-Version' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { type: 'rate_limit_exceeded', message: 'Rate limit exceeded' } } };
    if (req.path === '/charges') return list(charges, req);
    if (req.path === '/checkouts') return list(checkouts, req);
    if (req.path === '/invoices') return list(invoices, req);
    if (req.path === '/events') return list(events, req);
    return { status: 404, json: { error: { type: 'not_found', message: 'Not found' } } };
  };
  const advance = () => {
    charges.unshift({ ...charges[0], id: 'chg-new', code: 'CNEWX', created_at: iso(T0 + H), timeline: [{ time: iso(T0 + H), status: 'NEW' }], confirmed_at: null });
    invoices[2].status = 'PAID';
    events.unshift({ ...events[0], id: 'evt-new', created_at: iso(T0 + H) });
  };
  return { key: KEY, handler, advance };
};

module.exports = { createCoinbaseCommerceApi, ORIGIN };
