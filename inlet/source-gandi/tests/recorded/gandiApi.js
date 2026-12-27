'use strict';
// Recorded Gandi v5 API for the tests, written by hand in the shape of Gandi's
// API documentation (api.gandi.net/docs); NOT captured from a real account.
// Every name and address in it is made up.
//
// Bearer personal access token. Lists are bare arrays paged with page and
// per_page, with a total-count header. Errors are
// { code, message, object, cause }; one 429.

const ORIGIN = 'https://api.gandi.net';
const TOKEN = 'pat_recorded';
const HOUR = 3600 * 1000;

const createGandiApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const domain = (k) => ({ id: `d-${k}`, fqdn: `example${k}.org`, fqdn_unicode: `example${k}.org`, tld: 'org', owner: 'owner1', orga_owner: 'owner1', status: k % 20 === 0 ? ['clientTransferProhibited'] : [], autorenew: k % 2 === 0, nameserver: { current: k % 3 === 0 ? 'other' : 'livedns' }, tags: [], sharing_id: 'org-1', href: `https://api.gandi.net/v5/domain/domains/example${k}.org`, dates: { created_at: iso(T0), registry_ends_at: iso(T0 + 365 * 24 * HOUR), updated_at: iso(T0 + k * HOUR) } });
  const domains = Array.from({ length: 110 }, (_, k) => domain(k + 1));
  const orgs = [{ id: 'org-1', name: 'owner1', type: 'individual', corporate_name: null, country: 'MK', reseller: false, vat_number: null }, { id: 'org-2', name: 'Example Ltd', type: 'company', corporate_name: 'Example Ltd', country: 'MK', reseller: false, vat_number: 'MK123' }];
  const zones = [{ fqdn: 'example1.org', automatic_snapshots: true, domain_href: 'https://api.gandi.net/v5/livedns/domains/example1.org' }, { fqdn: 'example2.org', automatic_snapshots: false, domain_href: 'https://api.gandi.net/v5/livedns/domains/example2.org' }];
  const rec = (rrset_name, rrset_type, rrset_values) => ({ rrset_name, rrset_type, rrset_ttl: 10800, rrset_values, rrset_href: 'https://api.gandi.net/v5/livedns/' });
  const records = { 'example1.org': [rec('@', 'A', ['192.0.2.1']), rec('www', 'CNAME', ['example1.org.']), rec('@', 'MX', ['10 spool.mail.gandi.net.', '50 fb.mail.gandi.net.'])], 'example2.org': [rec('@', 'A', ['192.0.2.9'])] };
  const page = (all, req) => {
    const p = Number(req.query.get('page') || 1);
    const per = Number(req.query.get('per_page') || 100);
    return { headers: { 'total-count': String(all.length) }, json: all.slice((p - 1) * per, p * per) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 401, message: 'The server could not verify that you are authorized to access the document you requested.', object: 'HTTPUnauthorized', cause: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests', object: 'HTTPTooManyRequests', cause: 'Too Many Requests' } };
    const p = req.path.replace('/v5', '');
    if (p === '/organization/user-info') return { json: { id: 'u-1', username: 'owner1', firstname: 'Ana', lastname: 'Test' } };
    if (p === '/domain/domains') return page(req.query.get('sharing_id') === 'org-2' ? [] : domains, req);
    if (p === '/organization/organizations') return page(orgs, req);
    if (p === '/livedns/domains') return page(zones, req);
    const m = p.match(/^\/livedns\/domains\/([^/]+)\/records$/);
    if (m && records[m[1]]) return page(records[m[1]], req);
    return { status: 404, json: { code: 404, message: 'Not found', object: 'HTTPNotFound', cause: 'Not Found' } };
  };
  const advance = () => { domains[0] = { ...domains[0], autorenew: true }; domains.push(domain(111)); records['example2.org'].push(rec('www', 'A', ['192.0.2.10'])); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createGandiApi, ORIGIN };
