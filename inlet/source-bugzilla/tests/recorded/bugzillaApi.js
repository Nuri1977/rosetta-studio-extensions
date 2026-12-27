'use strict';
// Recorded Bugzilla REST API (5.x) for the tests, written by hand in the
// shape of Bugzilla's WebService API reference (bugzilla.readthedocs.io); NOT
// captured from a real server. Every name in it is made up.
//
// API key in the X-BUGZILLA-API-KEY header on <bugzilla>/rest. Bug searches
// answer { bugs: [...] } and take limit, offset, order and last_change_time
// (changed at or after); products answer { products: [...] }. Errors are
// { error: true, code, message }; one 429 on the way.

const ORIGIN = 'https://bugzilla.example.com';
const KEY = 'bzkey123';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');

const createBugzillaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const bugs = [];
  const addBug = (t) => { const id = bugs.length + 1; bugs.push({ id, summary: `Crash ${id}`, product: id % 3 ? 'Firebird' : 'Mailer', component: 'General', version: 'unspecified', status: 'NEW', resolution: '', is_open: true, severity: 'normal', priority: '--', platform: 'All', op_sys: 'All', target_milestone: '---', assigned_to: 'nobody@example.com', creator: 'pat@example.com', qa_contact: '', whiteboard: '', keywords: [], cc: ['sam@example.com'], depends_on: [], blocks: [], dupe_of: null, url: '', creation_time: iso(t), last_change_time: iso(t) }); };
  for (let k = 0; k < 520; k += 1) addBug(T0 + k * 60000);
  const products = [{ id: 1, name: 'Firebird', description: 'The browser', is_active: true, classification: 'Client', default_milestone: '---', has_unconfirmed: true, versions: [{ id: 1, name: 'unspecified' }], milestones: [{ id: 1, name: '---' }], components: [{ id: 10, name: 'General', description: 'Anything', is_active: true, default_assigned_to: 'nobody@example.com', default_qa_contact: '' }, { id: 11, name: 'UI', description: 'Screens', is_active: true, default_assigned_to: 'nobody@example.com', default_qa_contact: '' }] }, { id: 2, name: 'Mailer', description: 'Mail', is_active: true, classification: 'Client', default_milestone: '---', has_unconfirmed: false, versions: [], milestones: [], components: [{ id: 20, name: 'General', description: 'Anything', is_active: true, default_assigned_to: 'nobody@example.com', default_qa_contact: '' }] }];
  const handler = (req) => {
    if (req.headers['x-bugzilla-api-key'] !== KEY) return { status: 400, json: { error: true, code: 306, message: 'The API key you specified is invalid. Please check that you typed it correctly.', documentation: 'https://bugzilla.readthedocs.org/en/latest/api/' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: true, code: 429, message: 'Too many requests' } };
    if (req.path === '/rest/whoami') return { json: { id: 5, name: 'pat@example.com', real_name: 'Pat Doe' } };
    if (req.path === '/rest/version') return { json: { version: '5.2' } };
    if (req.path === '/rest/product') {
      const fields = (req.query.get('include_fields') || '').split(',');
      return { json: { products: products.map((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !fields[0] || fields.includes(k)))) } };
    }
    if (req.path === '/rest/bug') {
      const since = req.query.get('last_change_time');
      if (since && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(since)) return { status: 400, json: { error: true, code: 302, message: 'Invalid date' } };
      const product = req.query.get('product');
      const l = bugs.filter((b) => (!since || b.last_change_time >= since) && (!product || b.product === product)).sort((a, b) => a.id - b.id);
      const limit = Number(req.query.get('limit') || 0) || l.length;
      const offset = Number(req.query.get('offset') || 0);
      return { json: { bugs: l.slice(offset, offset + limit), faults: [] } };
    }
    return { status: 404, json: { error: true, code: 32614, message: 'A REST API resource was not found' } };
  };
  return { key: KEY, handler, advance: () => addBug(Date.now() - 1000) };
};

module.exports = { createBugzillaApi, ORIGIN };
