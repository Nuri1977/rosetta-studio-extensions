'use strict';
// Recorded Companies House answers for the tests, written by hand in the
// shape of the Companies House public data API documentation
// (developer.company-information.service.gov.uk); NOT captured from the real
// service. Every company and officer in it is made up.
//
// The API key is the user name of HTTP basic auth, with an empty password;
// a wrong one is a 401 { error, type }. /company/{number} is the profile (a
// missing one is a 404 { errors: [{ error, type }] }); /officers and
// /filing-history are { items, start_index, items_per_page, total_results
// or total_count }; /advanced-search/companies takes incorporated_from and
// _to, sic_codes, location, size (at most 5000) and start_index, and is
// { items, hits, kind }.

const ORIGIN = 'https://api.company-information.service.gov.uk';
const KEY = '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d';
const DAY = 86400000;

const createCompaniesHouseApi = (today) => {
  const COS = { '00445790': { n: 130, f: 105, name: 'SAMPLE TRADING PLC' }, SC123456: { n: 3, f: 4, name: 'SAMPLE SCOTLAND LIMITED' } };
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  const fresh = [];
  for (let d = 5; d >= 1; d -= 1) for (let k = 0; k < 2; k += 1) fresh.push({ company_number: `1600${d}${k}00`, company_name: `NEW SAMPLE ${d}-${k} LTD`, company_status: 'active', company_type: 'ltd', company_subtype: null, date_of_creation: day(today - d * DAY), date_of_cessation: null, registered_office_address: { address_line_1: '1 Sample Street', locality: 'Manchester', postal_code: 'M1 1AA', country: 'England' }, sic_codes: ['62012'], kind: 'search-results#company' });
  const page = (req, items, totalKey) => { const start = Number(req.query.get('start_index') || 0); const size = Math.min(Number(req.query.get('items_per_page') || 35), 100); return { json: { items: items.slice(start, start + size), start_index: start, items_per_page: size, [totalKey]: items.length } }; };
  const handler = (req) => {
    const auth = Buffer.from(String(req.headers.authorization || '').replace(/^Basic /, ''), 'base64').toString();
    if (auth !== `${KEY}:`) return { status: 401, json: { error: 'Invalid Authorization', type: 'ch:service' } };
    if (req.path === '/advanced-search/companies') {
      const from = req.query.get('incorporated_from'); const to = req.query.get('incorporated_to') || '9999';
      const size = Math.min(Number(req.query.get('size') || 20), 5000); const start = Number(req.query.get('start_index') || 0);
      const loc = (req.query.get('location') || '').toLowerCase();
      const items = fresh.filter((c) => c.date_of_creation >= from && c.date_of_creation <= to && (!loc || c.registered_office_address.locality.toLowerCase().includes(loc)));
      return items.length ? { json: { items: items.slice(start, start + size), hits: items.length, kind: 'search#advanced-company' } } : { status: 404, json: { items: [], hits: 0, kind: 'search#advanced-company' } };
    }
    const m = /^\/company\/([A-Z0-9]{8})(?:\/(officers|filing-history))?$/.exec(req.path);
    const co = m && COS[m[1]];
    if (!co) return { status: 404, json: { errors: [{ error: 'company-profile-not-found', type: 'ch:service' }] } };
    if (!m[2]) return { json: { company_number: m[1], company_name: co.name, company_status: 'active', type: m[1] === 'SC123456' ? 'ltd' : 'plc', jurisdiction: m[1] === 'SC123456' ? 'scotland' : 'england-wales', date_of_creation: '1947-11-27', registered_office_address: { address_line_1: '2 Sample Road', locality: 'London', postal_code: 'EC1A 1BB', country: 'United Kingdom' }, sic_codes: ['47110'], has_charges: true, has_insolvency_history: false, accounts: { next_due: '2027-09-30', last_accounts: { made_up_to: '2025-12-31', type: 'group' } }, confirmation_statement: { next_due: '2027-06-01' }, etag: `etag-${m[1]}`, can_file: true } };
    if (m[2] === 'officers') return page(req, Array.from({ length: co.n }, (_, k) => ({ name: `SAMPLE, Officer ${k}`, officer_role: k % 10 ? 'director' : 'secretary', appointed_on: '2020-01-01', resigned_on: k % 7 ? undefined : '2024-06-30', nationality: 'British', occupation: 'Director', country_of_residence: 'England', links: { officer: { appointments: `/officers/officer${m[1]}${k}abc/appointments` } } })), 'total_results');
    return page(req, Array.from({ length: co.f }, (_, k) => ({ transaction_id: `MzAwMDAw${k}`, category: k % 2 ? 'accounts' : 'confirmation-statement', type: k % 2 ? 'AA' : 'CS01', date: '2025-06-01', action_date: '2025-05-31', description: k % 2 ? 'accounts-with-accounts-type-group' : 'confirmation-statement-with-no-updates', description_values: { made_up_date: '2025-05-31' }, barcode: `X${k}ABCDE`, pages: 30, paper_filed: false, links: { self: `/company/${m[1]}/filing-history/MzAwMDAw${k}`, document_metadata: `https://frontend-doc-api.company-information.service.gov.uk/document/sample${k}` } })), 'total_count');
  };
  const advance = () => { for (let k = 0; k < 3; k += 1) fresh.push({ ...fresh[0], company_number: `1700000${k}`, company_name: `TODAY SAMPLE ${k} LTD`, date_of_creation: day(today) }); };
  return { handler, advance };
};

module.exports = { createCompaniesHouseApi, ORIGIN, KEY };
