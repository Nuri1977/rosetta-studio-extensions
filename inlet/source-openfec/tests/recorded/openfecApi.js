'use strict';
// Recorded OpenFEC answers for the tests, written by hand in the shape of the
// OpenFEC API documentation (api.open.fec.gov/developers); NOT captured from
// the real service. Every candidate, committee and filing in it is made up.
//
// Lists are { api_version, pagination: { page, per_page, count, pages },
// results }, paged by page and per_page (100 at most). A bad key is a 403
// { error: { code, message } } from api.data.gov. One 429 on the way.

const ORIGIN = 'https://api.open.fec.gov';
const KEY = 'recordedFecKey00000000000000000000000aaaa';
const DAY = 86400000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createOpenFecApi = (today) => {
  let calls = 0;
  const cands = Array.from({ length: 230 }, (_, k) => ({ candidate_id: `H6CA${String(k).padStart(5, '0')}`, name: `SAMPLE, CANDIDATE ${k}`, party: k % 2 ? 'DEM' : 'REP', party_full: k % 2 ? 'DEMOCRATIC PARTY' : 'REPUBLICAN PARTY', office: 'H', office_full: 'House', state: 'CA', district: String(k % 52).padStart(2, '0'), incumbent_challenge_full: 'Challenger', candidate_status: 'C', has_raised_funds: k % 3 > 0, election_years: [2026], cycles: [2026], first_file_date: '2025-02-01', last_file_date: '2025-11-01', load_date: '2025-12-01T03:00:00' }));
  const comms = Array.from({ length: 40 }, (_, k) => ({ committee_id: `C00${String(k).padStart(6, '0')}`, name: `SAMPLE COMMITTEE ${k}`, committee_type: 'H', committee_type_full: 'House', designation_full: 'Principal campaign committee', organization_type_full: null, party_full: 'DEMOCRATIC PARTY', state: 'CA', treasurer_name: 'TREASURER, SAMPLE', filing_frequency: 'Q', first_file_date: '2025-02-01', last_file_date: '2025-11-01', cycles: [2026], candidate_ids: [`H6CA${String(k).padStart(5, '0')}`] }));
  const filing = (k, t) => ({ file_number: 1700000 + k, committee_id: 'C00000003', committee_name: 'SAMPLE COMMITTEE 3', candidate_id: null, candidate_name: null, form_type: 'F3', report_type: 'Q3', report_type_full: 'OCTOBER QUARTERLY', document_description: 'OCTOBER QUARTERLY 2025', receipt_date: `${day(t)}T00:00:00`, coverage_start_date: '2025-07-01T00:00:00', coverage_end_date: '2025-09-30T00:00:00', total_receipts: 1000.5 + k, total_disbursements: 500.25, cash_on_hand_end_period: 2000, debts_owed_by_committee: 0, amendment_indicator: 'N', is_amended: false, most_recent: true, cycle: 2026, pdf_url: 'https://docquery.fec.gov/pdf/sample.pdf', fec_url: 'https://docquery.fec.gov/dcdev/posted/sample.fec' });
  const filings = Array.from({ length: 150 }, (_, k) => filing(k, today - (10 - (k % 8)) * DAY));
  const page = (rows, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 20), 100); const p = Number(req.query.get('page') || 1);
    return { json: { api_version: '1.0', pagination: { page: p, per_page: per, count: rows.length, pages: Math.max(1, Math.ceil(rows.length / per)) }, results: rows.slice((p - 1) * per, p * per) } };
  };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://api.data.gov/signup' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit.' } } };
    if (req.path === '/v1/candidates/') return page(cands.filter(() => req.query.get('cycle') === '2026' && req.query.get('state') === 'CA'), req);
    if (req.path === '/v1/committees/') return page(comms.filter(() => req.query.get('cycle') === '2026'), req);
    if (req.path === '/v1/filings/') {
      const from = req.query.get('min_receipt_date') || '0000'; const ids = req.query.getAll('committee_id');
      return page(filings.filter((f) => f.receipt_date.slice(0, 10) >= from && (!ids.length || ids.includes(f.committee_id))).sort((a, b) => (a.receipt_date < b.receipt_date ? -1 : 1)), req);
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { filings.push(filing(999, today - DAY)); };
  return { key: KEY, handler, advance };
};

module.exports = { createOpenFecApi, ORIGIN };
