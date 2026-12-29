'use strict';
// Recorded Sinch SMS answers for the tests, written by hand in the shape of
// Sinch's SMS REST API documentation (developers.sinch.com/docs/sms); NOT
// captured from a real service plan. Every name and number in it is made up.
//
// Bearer token per service plan. Lists are { count, page, page_size, <name>: [...] }
// paged with page (from 0) and page_size; batches, inbounds and delivery reports
// take start_date. Errors are { code, text }; one 429 on the way.

const ORIGIN = 'https://eu.sms.api.sinch.com';
const PLAN = 'a1b2c3d4e5plan';
const TOKEN = 'sinch_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const M = 60000;
const iso = (t) => new Date(t).toISOString();

const createSinchApi = () => {
  let calls = 0;
  const batches = [];
  for (let k = 1; k <= 330; k += 1) batches.push({ id: `01BATCH${k}`, to: [`4670000${k}`], from: 'Acme', canceled: false, body: `Your code is ${k}`, type: 'mt_text', delivery_report: 'summary', send_at: iso(T0 - k * M), expire_at: iso(T0 - k * M + 3 * 86400000), created_at: iso(T0 - k * M), modified_at: iso(T0 - k * M), flash_message: false });
  const inbounds = [];
  for (let k = 1; k <= 120; k += 1) inbounds.push({ id: `01INB${k}`, type: 'mo_text', from: `4670111${k}`, to: '46700000000', body: 'STOP', operator_id: '24001', sent_at: iso(T0 - k * M * 3 - 1000), received_at: iso(T0 - k * M * 3) });
  const reports = batches.map((b) => ({ type: 'recipient_delivery_report_sms', batch_id: b.id, recipient: b.to[0], code: 0, status: 'Delivered', at: iso(Date.parse(b.created_at) + 5000), operator_status_at: iso(Date.parse(b.created_at) + 4000) }));
  const groups = [];
  for (let k = 1; k <= 7; k += 1) groups.push({ id: `01GRP${k}`, name: `Group ${k}`, size: k * 10, created_at: iso(T0 - k * 86400000), modified_at: iso(T0 - k * 3600000), child_groups: [], auto_update: { to: '46700000000' } });
  const list = (key, rows, q, timeKey) => {
    const from = q.get('start_date');
    const kept = timeKey && from ? rows.filter((r) => Date.parse(r[timeKey]) >= Date.parse(from)) : rows;
    const size = Math.min(Number(q.get('page_size') || 30), 100);
    const n = Number(q.get('page') || 0);
    return { json: { count: kept.length, page: n, page_size: size, [key]: kept.slice(n * size, (n + 1) * size) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 'unauthorized', text: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'too_many_requests', text: 'Too many requests' } };
    const p = req.path.replace(`/xms/v1/${PLAN}`, '');
    if (p === '/batches') return list('batches', batches, req.query, 'created_at');
    if (p === '/inbounds') return list('inbounds', inbounds, req.query, 'received_at');
    if (p === '/delivery_reports') return list('delivery_reports', reports, req.query, 'at');
    if (p === '/groups') return list('groups', groups, req.query);
    return { status: 404, json: { code: 'not_found', text: 'Not found' } };
  };
  const advance = () => {
    batches.unshift({ ...batches[0], id: '01BATCHNEW', created_at: iso(T0 + M), modified_at: iso(T0 + M) });
    reports.unshift({ ...reports[0], batch_id: '01BATCHNEW', status: 'Dispatched', code: 401, at: iso(T0 + M + 5000) });
    inbounds.unshift({ ...inbounds[0], id: '01INBNEW', body: 'HELLO', received_at: iso(T0 + 2 * M) });
    groups[0].size = 99;
  };
  return { plan: PLAN, key: TOKEN, handler, advance };
};

module.exports = { createSinchApi, ORIGIN };
