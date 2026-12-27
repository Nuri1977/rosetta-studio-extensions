'use strict';
// Recorded Flowlu API for the tests, written by hand in the shape of Flowlu's
// REST API documentation (flowlu.com/api); NOT captured from a real account.
// Every name in it is made up.
//
// api_key query parameter on {company}.flowlu.com/api/v1/module. List calls
// take page and limit (at most 100) and answer { response: { total,
// total_result, page, count, items } }. Errors answer { error: { error_code,
// error_msg } }.

const ORIGIN = 'https://acme.flowlu.com';
const KEY = 'flowlu_recorded_key';
const P = '/api/v1/module/crm';
const dt = (k) => `2026-${String(1 + (k % 12)).padStart(2, '0')}-${String(1 + (k % 28)).padStart(2, '0')} 09:${String(k % 60).padStart(2, '0')}:00`;

const createFlowluApi = () => {
  let calls = 0;
  const accounts = [];
  const add = (k) => accounts.push({ id: 100 + k, type: k % 3 ? 2 : 1, name: k % 3 ? `Contact ${k}` : `Company ${k}`, first_name: k % 3 ? `First${k}` : null, last_name: k % 3 ? `Last${k}` : null, middle_name: null, email: `c${k}@example.test`, phone: null, owner_id: 1, industry_id: k % 3 ? null : 4, active: 1, created_by: 1, created_date: dt(k), updated_by: 1, updated_date: dt(k) });
  for (let k = 0; k < 250; k += 1) add(k);
  const leads = Array.from({ length: 40 }, (_, k) => ({ id: 500 + k, name: `Deal ${k}`, budget: 1000 + k * 250.5, pipeline_id: 1 + (k % 2), pipeline_stage_id: 10 + (k % 4), assignee_id: 1, source_id: null, active: [1, 1, 2, 3][k % 4], start_date: '2026-03-01', deadline: '2026-06-30', closing_date: k % 4 === 3 ? '2026-05-01' : null, created_date: dt(k), updated_date: dt(k) }));
  const pipelines = [{ id: 1, name: 'Sales' }, { id: 2, name: 'Partners' }];
  const stages = [10, 11, 12, 13].map((id, i) => ({ id, name: ['New', 'Qualified', 'Proposal', 'Closing'][i], pipeline_id: 1 + (i % 2) }));
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 401, json: { error: { error_code: 2, error_msg: 'Invalid api key' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { error_code: 29, error_msg: 'Too many requests' } } };
    const all = { [`${P}/account/list`]: accounts, [`${P}/lead/list`]: leads, [`${P}/pipeline/list`]: pipelines, [`${P}/pipeline_stage/list`]: stages }[req.path];
    if (!all) return { status: 404, json: { error: { error_code: 20, error_msg: 'not found' } } };
    const limit = Math.min(Number(req.query.get('limit') || 50), 100);
    const page = Number(req.query.get('page') || 1);
    const items = all.slice((page - 1) * limit, page * limit);
    return { json: { response: { total: all.length, total_result: all.length, page, count: items.length, items } } };
  };
  return { key: KEY, handler, advance: () => { add(250); leads[3].pipeline_stage_id = 13; leads[3].active = 3; } };
};

module.exports = { createFlowluApi, ORIGIN };
