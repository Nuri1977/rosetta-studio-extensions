'use strict';
// Recorded deSEC API for the tests, written by hand in the shape of deSEC's
// API documentation (desec.readthedocs.io); NOT captured from a real account.
// Every name and address in it is made up.
//
// Authorization: Token <secret>. Lists are bare arrays; above 500 items they
// must be asked for with ?cursor= and are paged through the Link header
// (rel="next"). Errors are { detail }; one 429.

const ORIGIN = 'https://desec.io';
const TOKEN = 'desec_recorded';
const HOUR = 3600 * 1000;
const MAX = 500;

const createDesecApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const domains = ['example.dedyn.io', 'example.org'].map((name, k) => ({ name, minimum_ttl: 3600, published: iso(T0 + k * HOUR), created: iso(T0), touched: iso(T0 + k * HOUR) }));
  const rr = (domain, subname, type, records) => ({ domain, subname, name: `${subname ? `${subname}.` : ''}${domain}.`, type, records, ttl: 3600, created: iso(T0), touched: iso(T0) });
  const rrsets = {
    'example.dedyn.io': [rr('example.dedyn.io', '', 'A', ['192.0.2.1']), rr('example.dedyn.io', '', 'NS', ['ns1.desec.io.', 'ns2.desec.org.'])],
    'example.org': [rr('example.org', '', 'MX', ['10 mail.example.org.']), ...Array.from({ length: 520 }, (_, k) => rr('example.org', `host${k}`, 'A', [`198.51.100.${k % 250}`]))],
  };
  const list = (all, req) => {
    if (!req.query.has('cursor')) return all.length > MAX ? { status: 400, json: { detail: 'Pagination required. Add ?cursor= to your request.' } } : { json: all };
    const at = Number(req.query.get('cursor') || 0);
    const headers = {};
    if (at + MAX < all.length) headers.link = `<${ORIGIN}${req.path}?cursor=${at + MAX}>; rel="next"`;
    return { headers, json: all.slice(at, at + MAX) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/v1/auth/account/') return { json: { email: 'owner@example.com', created: iso(T0), limit_domains: 15, outreach_preference: false } };
    if (req.path === '/api/v1/domains/') return list(domains, req);
    const m = req.path.match(/^\/api\/v1\/domains\/([^/]+)\/rrsets\/$/);
    if (m && rrsets[m[1]]) return list(rrsets[m[1]], req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { rrsets['example.dedyn.io'][0] = { ...rrsets['example.dedyn.io'][0], records: ['192.0.2.2'], touched: iso(Date.now()) }; rrsets['example.dedyn.io'].push(rr('example.dedyn.io', 'www', 'CNAME', ['example.dedyn.io.'])); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createDesecApi, ORIGIN };
