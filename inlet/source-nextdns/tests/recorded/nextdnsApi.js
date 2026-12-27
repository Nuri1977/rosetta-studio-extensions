'use strict';
// Recorded NextDNS API for the tests, written by hand in the shape of the
// NextDNS API documentation (nextdns.github.io/api); NOT captured from a real
// account. Every profile, device and domain in it is made up.
//
// X-Api-Key header. Answers are { data, meta: { pagination: { cursor } } };
// a null cursor ends the list. Logs take from, sort and limit.

const ORIGIN = 'https://api.nextdns.io';
const KEY = 'nd-recorded-key';

const createNextdnsApi = () => {
  let calls = 0;
  const profiles = [{ id: 'abc123', fingerprint: 'fp1', role: 'owner', name: 'Home' }, { id: 'def456', fingerprint: 'fp2', role: 'viewer', name: 'Office' }];
  const log = (t, domain, status, ip = '10.0.0.2') => ({ timestamp: t, domain, root: domain.split('.').slice(-2).join('.'), tracker: status === 'blocked' ? 'acme_tracker' : null, encrypted: true, protocol: 'DNS-over-HTTPS', clientIp: ip, client: 'apple-profile', device: { id: 'D1', name: 'Laptop', model: 'apple_mac' }, status, reasons: status === 'blocked' ? [{ id: 'blocklist:nextdns-recommended', name: 'NextDNS Ads & Trackers Blocklist' }] : [] });
  const logs = { abc123: [log('2026-12-20T10:00:00.000Z', 'www.example.com', 'default'), log('2026-12-20T10:00:05.000Z', 'ads.example.net', 'blocked'), log('2026-12-20T10:01:00.000Z', 'api.example.org', 'default')], def456: [log('2026-12-20T11:00:00.000Z', 'mail.example.com', 'allowed', '10.1.0.9')] };
  const analytics = {
    domains: [{ domain: 'www.example.com', root: 'example.com', queries: 120 }, { domain: 'ads.example.net', root: 'example.net', tracker: 'acme_tracker', queries: 40 }],
    status: [{ status: 'default', queries: 900 }, { status: 'blocked', queries: 100 }],
    devices: [{ id: 'D1', name: 'Laptop', model: 'apple_mac', localIp: '192.168.1.20', queries: 800 }, { id: '__UNIDENTIFIED__', queries: 200 }],
    protocols: [{ protocol: 'DNS-over-HTTPS', queries: 950 }, { protocol: 'UDP', queries: 50 }],
  };
  const page = (req, all, size) => {
    const limit = Math.min(Number(req.query.get('limit') || 100), size);
    const at = Number(req.query.get('cursor') || 0);
    const data = all.slice(at, at + limit);
    return { json: { data, meta: { pagination: { cursor: at + limit < all.length ? String(at + limit) : null } } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { errors: [{ code: 'forbidden' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'tooManyRequests' }] } };
    if (req.path === '/profiles') return page(req, profiles, 1);
    const m = req.path.match(/^\/profiles\/(\w+)\/(logs|analytics\/(\w+))$/);
    if (!m || !logs[m[1]]) return { status: 404, json: { errors: [{ code: 'notFound' }] } };
    if (m[2] === 'logs') {
      if (req.query.get('sort') !== 'asc') return { status: 400, json: { errors: [{ code: 'sort' }] } };
      const from = req.query.get('from');
      const list = logs[m[1]].filter((l) => !from || l.timestamp >= from);
      return page(req, list, 2);
    }
    if (req.query.get('from') !== '-30d') return { status: 400, json: { errors: [{ code: 'from' }] } };
    return page(req, analytics[m[3]] || [], 100);
  };
  const advance = () => { logs.abc123.push(log('2026-12-21T09:00:00.000Z', 'news.example.com', 'default')); analytics.domains.push({ domain: 'news.example.com', root: 'example.com', queries: 1 }); };
  return { handler, key: KEY, advance };
};

module.exports = { createNextdnsApi, ORIGIN };
