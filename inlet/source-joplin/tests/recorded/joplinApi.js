'use strict';
// Recorded Joplin Data API for the tests, written by hand in the shape of
// Joplin's Data API documentation (joplinapp.org/help/api/references/rest_api);
// NOT captured from a real app. Every note, notebook and tag in it is made up.
//
// token query parameter. Lists are pages of { items, has_more }, with only the
// fields asked for in fields; times are milliseconds.

const ORIGIN = 'http://joplin.example.com:41184';
const TOKEN = 'jo-recorded';

const createJoplinApi = () => {
  let calls = 0;
  const ms = (d) => Date.parse(`2026-12-${d}T10:00:00Z`);
  const note = (n) => ({ id: `n${n}`.padEnd(32, '0'), parent_id: 'f1'.padEnd(32, '0'), title: `Note ${n}`, body: `# Note ${n}\n\ntext`, created_time: ms(10 + n), updated_time: ms(10 + n), user_created_time: ms(10 + n), user_updated_time: ms(10 + n), is_conflict: 0, author: '', source_url: '', is_todo: n === 2 ? 1 : 0, todo_due: n === 2 ? ms(30) : 0, todo_completed: 0, markup_language: 1, is_shared: 0, encryption_applied: 0, latitude: '0.00000000' });
  const notes = [1, 2, 3].map(note);
  const folders = [{ id: 'f1'.padEnd(32, '0'), parent_id: '', title: 'Work', icon: '', share_id: '', created_time: ms(1), updated_time: ms(1) }];
  const tags = [{ id: 't1'.padEnd(32, '0'), parent_id: '', title: 'urgent', created_time: ms(2), updated_time: ms(2) }, { id: 't2'.padEnd(32, '0'), parent_id: '', title: 'idea', created_time: ms(2), updated_time: ms(2) }];
  const tagged = { [tags[0].id]: [notes[0].id, notes[1].id], [tags[1].id]: [] };
  const resources = [{ id: 'r1'.padEnd(32, '0'), title: 'scan.pdf', mime: 'application/pdf', filename: '', file_extension: 'pdf', size: 20480, created_time: ms(5), updated_time: ms(5) }];
  const page = (req, all) => {
    const limit = Number(req.query.get('limit') || 10);
    const p = Number(req.query.get('page') || 1);
    const fields = (req.query.get('fields') || 'id,parent_id,title').split(',');
    const items = all.slice((p - 1) * limit, p * limit).map((r) => Object.fromEntries(fields.filter((f) => f in r).map((f) => [f, r[f]])));
    return { json: { items, has_more: p * limit < all.length } };
  };
  const handler = (req) => {
    if (req.query.get('token') !== TOKEN) return { status: 403, json: { error: 'Invalid "token" parameter' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'slow down' } };
    if (req.path === '/notes') return page(req, notes);
    if (req.path === '/folders') return page(req, folders);
    if (req.path === '/tags') return page(req, tags);
    if (req.path === '/resources') return page(req, resources);
    const m = req.path.match(/^\/tags\/(\w+)\/notes$/);
    if (m) return page(req, (tagged[m[1]] || []).map((id) => notes.find((x) => x.id === id)));
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => { notes.push(note(4)); tagged[tags[1].id].push(notes[3].id); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createJoplinApi, ORIGIN };
