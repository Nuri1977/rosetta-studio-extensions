'use strict';
// Recorded ProPublica Nonprofit Explorer API for the tests, written by hand in
// the shape of the documented API (projects.propublica.org/nonprofits/api:
// search.json with q, state[id], ntee[id] and page from 0, and
// organizations/{ein}.json); NOT captured from the real service. The
// organizations and amounts in it are made up.

const ORIGIN = 'https://projects.propublica.org';
const P = '/nonprofits/api/v2';

const createPropublicaNonprofitsApi = () => {
  const org = (ein, name, city) => ({ ein, strein: `${String(ein).slice(0, 2)}-${String(ein).slice(2)}`, name, sub_name: name, city, state: 'NY', ntee_code: 'A51', raw_ntee_code: 'A51', subseccd: 3, has_subseccd: true, have_filings: true, have_extracts: true, have_pdfs: true, score: 10 });
  const orgs = [org(111111111, 'Sample Art Museum', 'Albany'), org(222222222, 'Example History Museum', 'Troy'), org(333333333, 'Test Science Museum', 'Buffalo')];
  const filings = { 111111111: [{ tax_prd: 202406, tax_prd_yr: 2024, formtype: 0, pdf_url: null, updated: '2025-05-01T12:00:00.000Z', totrevenue: 5200000, totfuncexpns: 4900000, totassetsend: 18000000, totliabend: 2100000, pct_compnsatncurrofcr: 0.04 }] };
  const handler = (req) => {
    if (req.path === `${P}/search.json`) {
      if (req.query.get('state[id]') && req.query.get('state[id]') !== 'NY') return { json: { total_results: 0, organizations: [], num_pages: 0, cur_page: 0, per_page: 25 } };
      const page = Number(req.query.get('page') || 0); const per = 2; // small pages, so the test pages
      const hit = orgs.filter((o) => !req.query.get('q') || o.name.toLowerCase().includes(req.query.get('q')));
      return { json: { total_results: hit.length, organizations: hit.slice(page * per, page * per + per), num_pages: Math.ceil(hit.length / per), cur_page: page, page_offset: page * per, per_page: per } };
    }
    const m = req.path.match(/^\/nonprofits\/api\/v2\/organizations\/(\d{9})\.json$/);
    if (m) {
      const o = orgs.find((x) => String(x.ein) === m[1]);
      if (!o) return { status: 404, json: { error: 'Not Found' } };
      return { json: { organization: { id: o.ein, ein: o.ein, name: o.name.toUpperCase(), careofname: null, address: '1 Museum Way', city: o.city.toUpperCase(), state: 'NY', zipcode: '12207-0000', subsection_code: 3, classification_codes: '1000', ruling_date: '1950-01-01', deductibility_code: 1, foundation_code: 15, activity_codes: '000', organization_code: 1, exempt_organization_status_code: 1, tax_period: '2024-06-01', asset_code: 8, income_code: 7, asset_amount: 18000000, income_amount: 5200000, revenue_amount: 5200000, ntee_code: 'A51', sort_name: null, created_at: '2025-01-10T00:00:00.000Z', updated_at: '2025-05-01T12:00:00.000Z' }, filings_with_data: filings[m[1]] || [], filings_without_data: [] } };
    }
    return { status: 404, json: { error: 'Not Found' } };
  };
  return { handler, advance: () => { filings[111111111].unshift({ tax_prd: 202506, tax_prd_yr: 2025, formtype: 0, pdf_url: 'https://example.org/f.pdf', updated: '2026-05-01T12:00:00.000Z', totrevenue: 5600000, totfuncexpns: 5000000, totassetsend: 19000000, totliabend: 2000000, pct_compnsatncurrofcr: 0.04 }); } };
};

module.exports = { createPropublicaNonprofitsApi, ORIGIN };
