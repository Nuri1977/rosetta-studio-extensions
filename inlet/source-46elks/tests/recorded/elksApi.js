'use strict';
// Recorded 46elks API for the tests, written by hand in the shape of the
// 46elks API documentation (46elks.com/docs); NOT captured from a real
// account. Every name in it is made up.
//
// Basic auth with the API username and password on api.46elks.com/a1. /me is
// one object. /numbers answers { data }. /sms, /mms and /calls answer
// { data, next } newest first: start takes records created before a time
// (next is the one to pass on), end takes those created after one, limit at
// most 100. Times are UTC with no zone mark. A refused login answers 401 text.

const ORIGIN = 'https://api.46elks.com';
const AUTH = `Basic ${Buffer.from('u4f1c2:elks-pass').toString('base64')}`;
const ts = (m) => new Date(Date.UTC(2026, 4, 1) + m * 60000).toISOString().replace('Z', '000').slice(0, 26);

const createElksApi = () => {
  let calls = 0;
  const sms = []; const mms = []; const voice = [];
  const addSms = (k) => sms.unshift({ id: `s${k}`, created: ts(k * 7), delivered: ts(k * 7 + 1), direction: k % 3 ? 'outgoing' : 'incoming', from: 'Shop', to: '+46700000' + String(k % 1000).padStart(3, '0'), message: `Your code is ${k}`, status: 'delivered', cost: 3500, parts: 1 });
  for (let k = 0; k < 260; k += 1) addSms(k);
  for (let k = 0; k < 5; k += 1) mms.unshift({ id: `m${k}`, created: ts(k * 100), direction: 'outgoing', from: '+46766860000', to: '+46700000001', message: 'Photo', status: 'delivered', cost: 20000, images: ['https://example.invalid/i.jpg'] });
  for (let k = 0; k < 40; k += 1) voice.unshift({ id: `c${k}`, created: ts(k * 30), direction: 'incoming', from: '+46700000002', to: '+46766860000', state: 'success', cost: 1200, duration: 60 + k, start: ts(k * 30), actions: [{ connect: '+46700000003' }], legs: [] });
  const log = (all, req) => {
    const before = req.query.get('start'); const after = req.query.get('end'); const lim = Math.min(Number(req.query.get('limit') || 100), 100);
    if (after && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.test(after)) return { status: 400, body: 'Bad end' };
    const rows = all.filter((r) => (!before || r.created < before) && (!after || r.created >= after.padEnd(26, '0')));
    const data = rows.slice(0, lim);
    return { json: rows.length > lim ? { data, next: data[data.length - 1].created } : { data } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, body: 'Authentication failed', headers: { 'content-type': 'text/plain' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, body: 'Too many requests' };
    const p = req.path.replace('/a1', '');
    if (p === '/me') return { json: { id: 'u4f1c2', displayname: 'Shop AB', email: 'ops@shop.example.se', mobilenumber: '+46700000000', currency: 'SEK', balance: 1534000, creditalert: 100000 } };
    if (p === '/numbers') return { json: { data: [{ id: 'n1', number: '+46766860000', active: 'yes', country: 'se', capabilities: ['sms', 'voice'], sms_url: 'https://hooks.example.se/sms', mms_url: null, voice_start: '{"connect":"+46700000003"}', allocated: ts(0), deallocated: null }] } };
    if (p === '/sms') return log(sms, req);
    if (p === '/mms') return log(mms, req);
    if (p === '/calls') return log(voice, req);
    return { status: 404, body: 'Not found' };
  };
  return { handler, advance: () => { for (let k = 260; k < 270; k += 1) addSms(k); } };
};

module.exports = { createElksApi, ORIGIN };
