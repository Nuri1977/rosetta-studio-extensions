'use strict';
// Recorded USAspending answers for the tests, written by hand in the shape of
// the USAspending API documentation (api.usaspending.gov/docs/endpoints:
// spending_by_award, toptier_agencies, recipient/state); NOT captured from
// the real service. Every award and amount in it is made up.
//
// The award search is a POST with { filters, fields, page, limit, sort,
// order } and answers { results: [...], page_metadata: { page, hasNext } }
// with fields named as asked. A bad body is a 422 { detail }. One 429 on
// the way.

const ORIGIN = 'https://api.usaspending.gov';
const DAY = 86400000;

const createUsaApi = (today) => {
  let calls = 0;
  const awards = [];
  const make = (k, modified) => ({ internal_id: 9000 + k, generated_internal_id: `CONT_AWD_SAMPLE${k}_9700`, 'Award ID': `SAMPLE${String(k).padStart(5, '0')}`, 'Recipient Name': `SAMPLE CONTRACTOR ${k % 9}`, recipient_id: `abc-${k % 9}-C`, 'Award Amount': 10000 + k * 100.5, 'Total Outlays': null, Description: 'SAMPLE SERVICES', 'Start Date': '2026-01-01', 'End Date': '2027-12-31', 'Last Modified Date': new Date(modified).toISOString().slice(0, 10), 'Awarding Agency': 'Department of Sample', 'Awarding Sub Agency': 'Sample Office', 'Funding Agency': 'Department of Sample', 'Contract Award Type': k % 2 ? 'DEFINITIVE CONTRACT' : 'PURCHASE ORDER', 'Place of Performance State Code': 'VA', NAICS: { code: '541512', description: 'COMPUTER SYSTEMS DESIGN SERVICES' }, PSC: { code: 'DA01', description: 'IT SUPPORT' }, agency_slug: 'department-of-sample', awarding_agency_id: 1 });
  for (let k = 1; k <= 250; k += 1) awards.push(make(k, today - (k % 5) * DAY));
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/v2/references/toptier_agencies/') return { json: { results: [{ agency_id: 1, toptier_code: '097', abbreviation: 'DOS', agency_name: 'Department of Sample', congressional_justification_url: null, active_fy: '2026', active_fq: '1', outlay_amount: 1.5e9, obligated_amount: 2e9, budget_authority_amount: 3e9, current_total_budget_authority_amount: 9e12, percentage_of_total_budget_authority: 0.03, agency_slug: 'department-of-sample' }, { agency_id: 2, toptier_code: '089', abbreviation: 'DOT', agency_name: 'Department of Tests', active_fy: '2026', active_fq: '1', outlay_amount: 1e8, obligated_amount: 2e8, budget_authority_amount: 3e8, current_total_budget_authority_amount: 9e12, percentage_of_total_budget_authority: 0.003, agency_slug: 'department-of-tests' }], messages: [] } };
    if (req.path === '/api/v2/recipient/state/') return { json: [{ fips: '51', code: 'VA', name: 'Virginia', type: 'state', amount: 1.2e11, count: 120000 }, { fips: '24', code: 'MD', name: 'Maryland', type: 'state', amount: 9e10, count: 80000 }, { fips: '72', code: 'PR', name: 'Puerto Rico', type: 'territory', amount: 4e9, count: 9000 }] };
    if (req.path === '/api/v2/search/spending_by_award/' && req.method === 'POST') {
      const b = req.body || {};
      const f = b.filters || {};
      const tp = (f.time_period || [])[0] || {};
      if (!Array.isArray(f.award_type_codes) || f.award_type_codes.join() !== 'A,B,C,D' || tp.date_type !== 'last_modified_date' || !Array.isArray(b.fields) || b.limit > 100) return { status: 422, json: { detail: 'Missing or bad filters' } };
      if (!f.agencies || f.agencies[0].name !== 'Department of Sample') return { json: { results: [], page_metadata: { page: 1, hasNext: false } } };
      const all = awards.filter((a) => a['Last Modified Date'] >= tp.start_date && a['Last Modified Date'] <= tp.end_date).sort((x, y) => x['Award ID'].localeCompare(y['Award ID']));
      const page = b.page || 1;
      const results = all.slice((page - 1) * b.limit, page * b.limit).map((a) => Object.fromEntries(Object.entries(a).filter(([k]) => b.fields.includes(k) || ['internal_id', 'generated_internal_id', 'agency_slug', 'awarding_agency_id'].includes(k))));
      return { json: { limit: b.limit, results, page_metadata: { page, hasNext: page * b.limit < all.length }, messages: [] } };
    }
    return { status: 404, json: { detail: 'Not found' } };
  };
  const advance = () => { awards[0]['Last Modified Date'] = new Date(today).toISOString().slice(0, 10); awards.push(make(251, today)); };
  return { handler, advance };
};

module.exports = { createUsaApi, ORIGIN };
