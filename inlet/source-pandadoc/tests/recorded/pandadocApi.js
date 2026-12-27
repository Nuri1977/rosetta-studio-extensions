'use strict';
// Recorded PandaDoc public API v1 for the tests, written by hand in the shape
// of PandaDoc's API documentation; NOT captured from a real workspace. Every
// document in it is made up.
//
// Authorization: API-Key <key>. Lists take count and page (from 1) and answer
// { results: [...] }, an empty list past the end; errors are { type, detail }.

const ORIGIN = 'https://api.pandadoc.com';
const KEY = 'pandadoc_recorded_key';
const T0 = Date.parse('2026-10-01T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString().replace('Z', '000Z');

const createPandadocApi = () => {
  let calls = 0;
  const froms = [];
  const doc = (k, status = 'document.completed', mod = k * 30) => ({ id: `doc${String(k).padStart(5, '0')}`, name: `Proposal ${k}`, status, date_created: at(k * 30), date_modified: at(mod), expiration_date: null, version: '2' });
  const documents = Array.from({ length: 240 }, (_, i) => doc(i + 1, i % 5 ? 'document.completed' : 'document.sent'));
  const templates = [1, 2, 3].map((k) => ({ id: `tpl${k}`, name: `Template ${k}`, date_created: at(k), date_modified: at(k + 10), version: '2' }));
  const forms = [{ id: 'form1', name: 'Lead form', status: 'active', created_date: at(1), modified_date: at(2), views: 120, responses: 14, description: '' }];
  const folders = [{ uuid: 'f-1', name: 'Sales', date_created: at(1), parent_uuid: null, has_sub_folders: true }, { uuid: 'f-2', name: 'Q4', date_created: at(2), parent_uuid: 'f-1', has_sub_folders: false }];
  const members = [1, 2].map((k) => ({ membership_id: `mem${k}`, user_id: `usr${k}`, email: `user${k}@example.com`, first_name: `User`, last_name: `${k}`, is_active: true, workspace: 'ws1', role: k === 1 ? 'Admin' : 'Member', date_created: at(k), date_modified: at(k) }));
  const handler = (req) => {
    if (req.headers.authorization !== `API-Key ${KEY}`) return { status: 401, json: { type: 'authentication_error', detail: 'Authentication credentials were not provided.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'rate_limit_error', detail: 'Request was throttled.' } };
    const count = Number(req.query.get('count') || 50);
    const page = Number(req.query.get('page') || 1);
    const list = (rows) => ({ json: { results: rows.slice((page - 1) * count, page * count) } });
    switch (req.path) {
      case '/public/v1/members/current/': return { json: { user_id: 'usr1', membership_id: 'mem1', email: 'user1@example.com', first_name: 'User', last_name: '1', workspace: 'ws1', workspace_name: 'Acme Sales' } };
      case '/public/v1/documents': {
        const from = req.query.get('modified_from'); froms.push(from);
        return list(documents.filter((d) => !from || Date.parse(d.date_modified) >= Date.parse(from)).sort((a, b) => a.date_modified.localeCompare(b.date_modified)));
      }
      case '/public/v1/templates': return list(templates);
      case '/public/v1/forms': return list(forms);
      case '/public/v1/documents/folders': return list(folders);
      case '/public/v1/members/': return { json: { results: page === 1 ? members : [] } };
      default: return { status: 404, json: { type: 'not_found', detail: 'Not found.' } };
    }
  };
  const advance = () => { documents[0] = doc(1, 'document.voided', 9000); documents.push(doc(241, 'document.draft', 9001)); forms[0].responses = 15; };
  return { handler, key: KEY, advance, froms };
};

module.exports = { createPandadocApi, ORIGIN };
