'use strict';
// Recorded POEditor answers for the tests, written by hand in the shape of
// POEditor's API v2 documentation (poeditor.com/docs/api); NOT captured from a
// real account. Every name in it is made up.
//
// Every call is a POST with a form body holding api_token (and id for a
// project). Answers are { response: { status, code, message }, result }; a
// refused token is HTTP 200 with status "fail". One 429 on the way.

const ORIGIN = 'https://api.poeditor.com';
const TOKEN = 'poeditor-recorded-token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+0000');

const createPoeditorApi = () => {
  let calls = 0;
  const projects = [1, 2, 3].map((k) => ({ id: 400000 + k, name: `App ${k}`, public: 0, open: k === 3 ? 1 : 0, created: iso(T0 - k * 900 * H) }));
  const languages = {};
  const terms = {};
  for (const p of projects) {
    languages[p.id] = ['en', 'de', 'fr', 'mk'].slice(0, 2 + (p.id % 3)).map((code, i) => ({ name: code.toUpperCase(), code, translations: 100 - i * 10, percentage: 100 - i * 9.5, updated: iso(T0 - i * H) }));
    terms[p.id] = [];
    for (let k = 1; k <= 150; k += 1) terms[p.id].push({ term: `screen.label_${k}`, context: k % 10 ? '' : 'button', plural: '', created: iso(T0 - k * H * 3), updated: k % 4 ? '' : iso(T0 - k * H), translation: { content: '', fuzzy: 0, updated: '' }, reference: '', tags: k % 2 ? ['ui'] : [], comment: '' });
  }
  const contributors = [{ name: 'Lin', email: 'lin@team.example', permissions: [{ project: { id: '400001', name: 'App 1' }, type: 'administrator' }] }, { name: 'Ugo', email: 'ugo@team.example', permissions: [{ project: { id: '400002', name: 'App 2' }, type: 'contributor', proofreader: true, languages: ['de'] }] }];
  const ok = (result) => ({ json: { response: { status: 'success', code: '200', message: 'OK' }, result } });
  const handler = (req) => {
    const b = req.body || {};
    if (req.method !== 'POST') return { status: 405, json: { response: { status: 'fail', code: '405', message: 'Method not allowed' } } };
    if (b.api_token !== TOKEN) return { json: { response: { status: 'fail', code: '4011', message: 'Invalid API Token' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { response: { status: 'fail', code: '4048', message: 'Too many requests' } } };
    if (req.path === '/v2/projects/list') return ok({ projects });
    if (req.path === '/v2/contributors/list') return ok({ contributors });
    const id = Number(b.id);
    if (!languages[id]) return { json: { response: { status: 'fail', code: '4012', message: 'Invalid project ID' } } };
    if (req.path === '/v2/languages/list') return ok({ languages: languages[id] });
    if (req.path === '/v2/terms/list') return ok({ terms: terms[id] });
    return { status: 404, json: { response: { status: 'fail', code: '404', message: 'Not found' } } };
  };
  const advance = () => {
    terms[400001].push({ ...terms[400001][0], term: 'screen.new', created: iso(T0 + H) });
    languages[400002][1].percentage = 100;
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createPoeditorApi, ORIGIN };
