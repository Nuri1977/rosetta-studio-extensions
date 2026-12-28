'use strict';
// Recorded openFDA answers for the tests, written by hand in the shape of the
// openFDA API documentation (open.fda.gov/apis); NOT captured from the real
// service. Every firm, product and report in it is made up.
//
// Answers are { meta: { last_updated, results: { skip, limit, total } },
// results }, filtered by search=field:[YYYYMMDD TO YYYYMMDD] and paged by skip
// and limit (1,000 at most). A search that matches nothing is a 404
// { error: { code: 'NOT_FOUND', message } }; a bad key is a 403. One 429 on
// the way.

const ORIGIN = 'https://api.fda.gov';
const KEY = 'recordedFdaKey0000000000000000000000aaaa';
const DAY = 86400000;
const ymd = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');

const createOpenFdaApi = (today) => {
  let calls = 0;
  const recall = (prefix, k, t) => ({ recall_number: `${prefix}-${1000 + k}-2026`, event_id: String(90000 + k), status: 'Ongoing', classification: 'Class II', product_type: prefix === 'D' ? 'Drugs' : prefix === 'F' ? 'Food' : 'Devices', recalling_firm: `Sample Firm ${k % 9}`, city: 'Springfield', state: 'IL', country: 'United States', voluntary_mandated: 'Voluntary: Firm initiated', initial_firm_notification: 'Letter', distribution_pattern: 'Nationwide', product_description: `Sample product ${k}`, product_quantity: '100 units', reason_for_recall: 'Made-up reason', code_info: 'Lot 1', recall_initiation_date: ymd(t - 20 * DAY), center_classification_date: ymd(t - DAY), report_date: ymd(t), openfda: {} });
  const data = {
    '/drug/enforcement.json': [...Array.from({ length: 1100 }, (_, k) => recall('D', k, today - 15 * DAY)), ...Array.from({ length: 10 }, (_, k) => recall('D', 2000 + k, today - 2 * DAY))],
    '/food/enforcement.json': Array.from({ length: 5 }, (_, k) => recall('F', k, today - (12 - k) * DAY)),
    '/device/enforcement.json': Array.from({ length: 3 }, (_, k) => recall('Z', k, today - 5 * DAY)),
    '/drug/event.json': [],
  };
  const event = (id, t) => ({ safetyreportid: String(id), safetyreportversion: '1', receivedate: ymd(t), receiptdate: ymd(t), transmissiondate: ymd(t + DAY), serious: '1', seriousnessdeath: id % 5 ? undefined : '1', seriousnesshospitalization: '1', occurcountry: 'US', primarysourcecountry: 'US', companynumb: `US-SAMPLE-${id}`, primarysource: { qualification: '5', reportercountry: 'US' }, sender: { sendertype: '2', senderorganization: 'FDA-Public Use' }, patient: { patientonsetage: '61', patientonsetageunit: '801', patientsex: '2', reaction: [{ reactionmeddrapt: 'Nausea' }, { reactionmeddrapt: 'Headache' }], drug: [{ medicinalproduct: 'SAMPLEDRUG' }] } });
  for (let d = 2; d <= 10; d += 1) [1, 2].forEach((k) => data['/drug/event.json'].push(event(30000000 + d * 10 + k, today - d * DAY)));
  const handler = (req) => {
    const key = req.query.get('api_key');
    if (key && key !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://open.fda.gov/apis/authentication/' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'OVER_RATE_LIMIT', message: 'Too many requests' } } };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'Not found' } } };
    const m = (req.query.get('search') || '').match(/^(\w+):\[(\d{8}) TO (\d{8})\]$/);
    const found = m ? rows.filter((r) => r[m[1]] >= m[2] && r[m[1]] <= m[3]) : rows;
    const limit = Math.min(Number(req.query.get('limit') || 1), 1000); const skip = Number(req.query.get('skip') || 0);
    if (!found.length) return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'No matches found!' } } };
    return { json: { meta: { disclaimer: 'Do not rely on openFDA to make decisions regarding medical care.', last_updated: '2026-12-20', results: { skip, limit, total: found.length } }, results: found.slice(skip, skip + limit) } };
  };
  const advance = () => {
    data['/food/enforcement.json'].push(recall('F', 99, today - DAY));
    data['/drug/event.json'].push(event(39999999, today - DAY));
  };
  return { key: KEY, handler, advance };
};

module.exports = { createOpenFdaApi, ORIGIN };
