'use strict';
// Recorded Alchemer API (v5) for the tests, written by hand in the shape of
// Alchemer's API documentation (apihelp.alchemer.com); NOT captured from a
// real account. Every name and number in it is made up.
//
// api_token and api_token_secret as query parameters on
// https://api.alchemer.com/v5. Lists take page and resultsperpage (up to 500)
// and answer { result_ok, total_count, page, total_pages, results_per_page,
// data }. Responses take filter[field|operator|value][n]. Times are
// "YYYY-MM-DD HH:MM:SS EST". Errors are { result_ok: false, code, message };
// one 429.

const ORIGIN = 'https://api.alchemer.com';
const TOKEN = 'recordedtoken';
const SECRET = 'recordedsecret';

const createAlchemerApi = () => {
  let calls = 0;
  const surveys = [
    { id: '7100001', title: 'Customer satisfaction', type: 'Standard Survey', status: 'Launched', team: [{ id: '1', name: 'Support' }], forward_only: false, languages: ['English'], statistics: { Complete: 1050 }, links: { default: 'https://www.surveygizmo.com/s3/7100001/csat' }, created_on: '2026-01-02 10:00:00 EST', modified_on: '2026-01-02 11:00:00 EST' },
    { id: '7100002', title: 'Product feedback', type: 'Standard Survey', status: 'Closed', team: [], forward_only: true, languages: ['English'], statistics: { Complete: 2 }, links: {}, created_on: '2026-01-03 10:00:00 EST', modified_on: '2026-01-03 10:00:00 EST' },
  ];
  const responses = { 7100001: [], 7100002: [] };
  const hm = (k) => `${String(Math.floor(k / 60) % 24).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}`;
  const add = (s, k, day = '2026-01-05') => responses[s].push({ id: String(k + 1), contact_id: '', status: k % 20 ? 'Complete' : 'Partial', is_test_data: '0', language: 'English', session_id: `1700000000_${k}`, referer: '', date_started: `${day} ${hm(k)}:00 EST`, date_submitted: `${day} ${hm(k)}:30 EST`, survey_data: { 2: { id: 2, type: 'RADIO', question: 'How satisfied are you?', answer: String(1 + (k % 5)) } } });
  for (let k = 0; k < 1050; k += 1) add('7100001', k);
  add('7100002', 0, '2026-01-04'); add('7100002', 1, '2026-01-04');
  const lists = [{ id: '300', list_name: 'Newsletter', list_owner: '1', list_contacts_count: 42, created_on: '2026-01-02 08:00:00 EST', modified_on: '2026-01-02 08:00:00 EST' }];
  const page = (list, req) => {
    const size = Number(req.query.get('resultsperpage') || 50);
    const p = Number(req.query.get('page') || 1);
    return { json: { result_ok: true, total_count: list.length, page: p, total_pages: Math.max(1, Math.ceil(list.length / size)), results_per_page: size, data: list.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.query.get('api_token') !== TOKEN || req.query.get('api_token_secret') !== SECRET) return { status: 401, json: { result_ok: false, code: 401, message: 'Invalid API token or secret' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { result_ok: false, code: 429, message: 'Rate limit exceeded' } };
    if (req.path === '/v5/survey') return page(surveys, req);
    if (req.path === '/v5/contactlist') return page(lists, req);
    const m = req.path.match(/^\/v5\/survey\/(\d+)\/surveyresponse$/);
    if (m) {
      let list = responses[m[1]] || [];
      if (req.query.get('filter[field][0]') === 'date_submitted' && req.query.get('filter[operator][0]') === '>=') {
        const from = req.query.get('filter[value][0]');
        list = list.filter((r) => r.date_submitted.slice(0, 10) >= from.slice(0, 10));
      }
      return page(list, req);
    }
    return { status: 404, json: { result_ok: false, code: 404, message: 'Not found' } };
  };
  return { token: TOKEN, secret: SECRET, handler, advance: () => add('7100001', 1050, '2026-01-09') };
};

module.exports = { createAlchemerApi, ORIGIN };
