'use strict';
// Recorded Flowroute API for the tests, written by hand in the shape of the
// Flowroute API documentation (developer.flowroute.com); NOT captured from a
// real account. Every name in it is made up.
//
// Basic auth with the access key and secret key on api.flowroute.com. Lists
// answer JSON:API { data: [{ id, type, attributes }], links }, limit at most 200
// and offset. /v2.1/messages needs start_date and takes end_date (ISO times).
// A refused login answers 401 { errors: [{ detail }] }.

const ORIGIN = 'https://api.flowroute.com';
const AUTH = `Basic ${Buffer.from('fr-access:fr-secret').toString('base64')}`;
const ts = (m) => new Date(Date.UTC(2026, 5, 1) + m * 60000).toISOString();

const createFlowrouteApi = () => {
  let calls = 0;
  const msgs = [];
  const add = (k) => msgs.unshift({ id: `mdr2-${k}`, type: 'message', attributes: { timestamp: ts(k * 11), direction: k % 3 ? 'outbound' : 'inbound', from: '12065550100', to: '12065550199', body: `Ticket ${k}`, status: 'delivered', message_type: 'longcode', message_encoding: 0, is_mms: false, amount_display: '$0.0040', amount_nanodollars: 4000000, delivery_receipts: [] } });
  for (let k = 0; k < 450; k += 1) add(k);
  const list = (all, req) => {
    const lim = Math.min(Number(req.query.get('limit') || 10), 200); const off = Number(req.query.get('offset') || 0);
    return { json: { data: all.slice(off, off + lim), links: { self: req.path } } };
  };
  const resource = (type, rows) => rows.map(([id, attributes]) => ({ id, type, attributes }));
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { errors: [{ detail: 'Unauthorized: invalid credentials', status: 401, title: 'Unauthorized' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ detail: 'Rate limit exceeded' }] } };
    if (req.path === '/v2/numbers') return list(resource('number', [1, 2, 3].map((k) => [`1206555010${k}`, { value: `1206555010${k}`, alias: k === 1 ? 'Main line' : null, number_type: 'standard', rate_center: 'seattle', state: 'wa', cnam_lookups_enabled: k === 1 }])), req);
    if (req.path === '/v2/routes') return list(resource('route', [['5001', { alias: 'Office PBX', route_type: 'sip-reg', value: null }], ['5002', { alias: 'Cell', route_type: 'number', value: '12065550177' }]]), req);
    if (req.path === '/v2/cnams') return list(resource('cnam', [['22', { value: 'ACME SUPPORT', is_approved: true, rejection_reason: null, creation_datetime: '2026-04-02T10:00:00Z', approval_datetime: '2026-04-03T09:00:00Z' }]]), req);
    if (req.path === '/v2/e911s') return list(resource('e911', [['311', { label: 'HQ', first_name: 'Ana', last_name: 'Diaz', street_number: '100', street_name: 'Pine St', address_type: 'Suite', address_type_number: '4', city: 'Seattle', state: 'WA', zip: '98101', country: 'US' }]]), req);
    if (req.path === '/v2.1/messages') {
      const from = req.query.get('start_date');
      if (!from) return { status: 400, json: { errors: [{ detail: 'start_date is required' }] } };
      return list(msgs.filter((m) => m.attributes.timestamp >= from && m.attributes.timestamp <= (req.query.get('end_date') || '9')), req);
    }
    return { status: 404, json: { errors: [{ detail: 'Not found' }] } };
  };
  return { handler, advance: () => { for (let k = 450; k < 456; k += 1) add(k); } };
};

module.exports = { createFlowrouteApi, ORIGIN };
