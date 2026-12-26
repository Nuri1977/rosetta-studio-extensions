'use strict';
// Recorded Formbricks management API for the tests, written by hand in the
// shape of Formbricks' API reference (formbricks.com/docs/api); NOT captured
// from a real environment. Every name and address in it is made up. Served at
// a made-up self-hosted address, to test the address setting.
//
// Key in the x-api-key header. Lists answer { data }; responses take limit
// and skip, newest first. Errors are { code, message, details }; one 429.

const ORIGIN = 'https://forms.example.com';
const KEY = 'fb_recorded_key';
const P = '/api/v1/management';
const HOUR = 3600 * 1000;

const createFormbricksApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const surveys = [{ id: 'sv_nps', name: 'NPS', type: 'link', status: 'inProgress', environmentId: 'env_1', createdBy: 'usr_1', displayOption: 'displayOnce', questions: [{ id: 'q_score', type: 'nps', headline: { default: 'How likely?' } }], triggers: [], createdAt: iso(T0), updatedAt: iso(T0) }, { id: 'sv_exit', name: 'Exit', type: 'app', status: 'paused', environmentId: 'env_1', createdBy: 'usr_1', displayOption: 'respondMultiple', questions: [], triggers: [{ actionClass: { name: 'Cancel' } }], createdAt: iso(T0), updatedAt: iso(T0) }];
  const response = (k) => ({ id: `rsp_${k}`, surveyId: k % 4 ? 'sv_nps' : 'sv_exit', finished: k % 6 !== 0, language: 'default', contact: k % 2 ? { id: `ct_${k}`, userId: `u${k}` } : null, data: { q_score: k % 11 }, meta: { source: 'link', userAgent: { os: 'Mac OS' } }, ttc: { q_score: 1200 }, tags: [], createdAt: iso(T0 + k * HOUR), updatedAt: iso(T0 + k * HOUR) });
  const responses = Array.from({ length: 230 }, (_, k) => response(229 - k));
  const actions = [{ id: 'ac_1', name: 'Cancel', description: '', type: 'code', key: 'cancel', environmentId: 'env_1', createdAt: iso(T0), updatedAt: iso(T0) }];
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { code: 'not_authenticated', message: 'Not authenticated', details: { 'x-Api-Key': 'Header not provided or API Key invalid' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'too_many_requests', message: 'Too many requests' } };
    if (req.path === `${P}/me`) return { json: { id: 'env_1', type: 'production', project: { id: 'prj_1', name: 'Website' } } };
    if (req.path === `${P}/surveys`) return { json: { data: surveys } };
    if (req.path === `${P}/action-classes`) return { json: { data: actions } };
    if (req.path === `${P}/responses`) { const s = Number(req.query.get('skip') || 0); return { json: { data: responses.slice(s, s + Number(req.query.get('limit') || 10)) } }; }
    return { status: 404, json: { code: 'not_found', message: 'Not found' } };
  };
  return { handler, advance: () => responses.unshift(response(230)) };
};

module.exports = { createFormbricksApi, ORIGIN };
