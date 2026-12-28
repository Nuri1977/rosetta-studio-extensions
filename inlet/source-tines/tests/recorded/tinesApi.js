'use strict';
// Recorded Tines REST API (v1) for the tests, written by hand in the shape of
// Tines' API documentation (tines.com/api); NOT captured from a real tenant.
// Every name in it is made up.
//
// Bearer API key on <tenant>/api/v1. Lists take per_page (at most 500) and
// page, and answer { <name>: [...], meta: { current_page, next_page (a full
// address, null on the last page), per_page, pages, count } }. Errors are
// { error }; one 429 on the way.

const ORIGIN = 'https://acme.tines.com';
const KEY = 'tines_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createTinesApi = () => {
  let calls = 0;
  const data = {
    teams: [1, 2].map((k) => ({ id: k, name: `Team ${k}`, groups: [{ id: k, name: 'Admins' }] })),
    folders: [1, 2, 3].map((k) => ({ id: k, name: `Folder ${k}`, content_type: 'STORY', team_id: (k % 2) + 1, size: k * 2 })),
    stories: [],
    audit_logs: [],
  };
  const addStory = (k) => data.stories.push({ id: 100 + k, guid: `g${k}`, name: `Story ${k}`, slug: `story_${k}`, description: '', team_id: (k % 2) + 1, folder_id: k % 3 ? 1 : null, user_id: 5, disabled: k % 9 === 0, priority: false, locked: false, change_control_enabled: k === 1, send_to_story_enabled: false, entry_agent_id: null, keep_events_for: 604800, tags: k === 2 ? ['phishing'] : [], owners: [5], mode: 'LIVE', created_at: iso(T0 + k * 60000), updated_at: iso(T0 + k * 60000), edited_at: iso(T0 + k * 60000) });
  for (let k = 0; k < 612; k += 1) addStory(k);
  for (let k = 0; k < 40; k += 1) data.audit_logs.push({ id: 9000 + k, operation_name: k % 2 ? 'StoryUpdate' : 'Login', user_id: 5, user_email: 'ana@acme.example', user_name: 'Ana', tenant_id: 1, request_ip: '10.0.0.1', request_user_agent: 'Mozilla', inputs: { storyId: 100 }, created_at: iso(T0 + k * 1000), updated_at: iso(T0 + k * 1000) });
  const page = (name, q) => {
    const per = Math.min(Number(q.get('per_page') || 20), 500);
    const n = Number(q.get('page') || 1);
    const rows = data[name];
    const pages = Math.max(1, Math.ceil(rows.length / per));
    const next = n < pages ? `${ORIGIN}/api/v1/${name}?per_page=${per}&page=${n + 1}` : null;
    return { json: { [name]: rows.slice((n - 1) * per, n * per), meta: { current_page: `${ORIGIN}/api/v1/${name}?page=${n}`, previous_page: null, next_page: next, next_page_number: next ? n + 1 : null, per_page: per, pages, count: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    const name = req.path.replace('/api/v1/', '');
    if (data[name]) return page(name, req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addStory(612); data.stories[0].name = 'Story 0, renamed'; } };
};

module.exports = { createTinesApi, ORIGIN };
