'use strict';
// Recorded seven (sms77) API for the tests, written by hand in the shape of the
// seven API documentation (docs.seven.io); NOT captured from a real account.
// Every name in it is made up.
//
// The API key goes in the X-Api-Key header on gateway.seven.io/api. /balance
// is one object. The journals are plain lists, newest first, that take
// date_from (a day), limit (at most 100) and offset. Contacts and groups answer
// { pagingMetadata: { has_more }, data }. Times have no zone. A refused key
// answers 401 { error }.

const ORIGIN = 'https://gateway.seven.io';
const KEY = 'seven-key-abc';
const ts = (m) => new Date(Date.UTC(2026, 4, 1) + m * 60000).toISOString().replace('T', ' ').slice(0, 19);

const createSevenApi = () => {
  let calls = 0;
  const out = []; const inb = []; const voice = [];
  const add = (k) => out.unshift({ id: `7${k}`, timestamp: ts(k * 90), from: 'Shop', to: `49170${String(k).padStart(7, '0')}`, text: `Order ${k} is on its way`, price: '0.075', type: 'direct', connection: 'http', dlr: 'DELIVERED', dlr_timestamp: ts(k * 90 + 1), foreign_id: null, label: null, latency: '2.1', mccmnc: '26202' });
  for (let k = 0; k < 250; k += 1) add(k);
  for (let k = 0; k < 12; k += 1) inb.unshift({ id: `i${k}`, timestamp: ts(k * 600), from: '491700000001', to: '491771783130', text: 'STOP', price: '0' });
  for (let k = 0; k < 3; k += 1) voice.unshift({ id: `v${k}`, timestamp: ts(k * 1440 + 600), from: '491771783130', to: '491700000002', text: 'Your code is 1234', price: '0.045', duration: '14', status: 'completed', error: null });
  const journal = (all, req) => {
    const from = req.query.get('date_from');
    if (from && !/^\d{4}-\d\d-\d\d$/.test(from)) return { status: 400, json: { error: 'date_from must be YYYY-MM-DD' } };
    const rows = from ? all.filter((r) => r.timestamp.slice(0, 10) >= from) : all;
    const lim = Math.min(Number(req.query.get('limit') || 100), 100); const off = Number(req.query.get('offset') || 0);
    return { json: rows.slice(off, off + lim) };
  };
  const paged = (all, req) => {
    const lim = Number(req.query.get('limit') || 30); const off = Number(req.query.get('offset') || 0);
    const data = all.slice(off, off + lim);
    return { json: { pagingMetadata: { offset: off, count: data.length, total: all.length, limit: lim, has_more: off + lim < all.length }, data } };
  };
  const contacts = Array.from({ length: 130 }, (_, k) => ({ id: 1000 + k, initials: { initials: 'MM', color: '#00d488' }, validation: { state: 'valid', timestamp: ts(k) }, properties: { firstname: `Max${k}`, lastname: 'Muster', mobile_number: `49170${String(k).padStart(7, '0')}`, home_number: null, email: null, address: null, postal_code: null, city: 'Kiel', birthday: null, notes: null }, groups: [1], created: ts(k) }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too Many Requests' } };
    const p = req.path.replace('/api', '');
    if (p === '/balance') return { json: { amount: 42.17, currency: 'EUR' } };
    if (p === '/journal/outbound') return journal(out, req);
    if (p === '/journal/inbound') return journal(inb, req);
    if (p === '/journal/voice') return journal(voice, req);
    if (p === '/contacts') return paged(contacts, req);
    if (p === '/groups') return paged([{ id: 1, name: 'Customers', members_count: 130, created: ts(0) }, { id: 2, name: 'VIP', members_count: 0, created: ts(5) }], req);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { for (let k = 250; k < 255; k += 1) add(k); } };
};

module.exports = { createSevenApi, ORIGIN, KEY };
