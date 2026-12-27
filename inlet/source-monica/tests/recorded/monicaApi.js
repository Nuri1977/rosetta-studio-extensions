'use strict';
// Recorded Monica API for the tests, written by hand in the shape of Monica's
// API documentation (monicahq.com/api); NOT captured from a real account.
// Every name and ID in it is made up.
//
// Bearer token. Lists page with page and limit (at most 100) and give
// meta.current_page and meta.last_page; contacts can be sorted by updated_at.

const ORIGIN = 'https://monica.example.com';
const TOKEN = 'monica_recorded';

const createMonicaApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00Z`;
  const contact = (k) => ({ id: k, object: 'contact', hash_id: `h:${k}`, first_name: `First${k}`, last_name: `Last${k}`, nickname: null, complete_name: `First${k} Last${k}`, initials: 'FL', gender: 'Rather not say', gender_type: 'O', is_starred: k === 1, is_partial: false, is_active: true, is_dead: false, is_me: false, last_called: null, last_activity_together: null, stay_in_touch_frequency: 30, stay_in_touch_trigger_date: '2026-11-01T00:00:00Z', information: { career: { job: 'Engineer', company: 'Example' }, dates: { birthdate: { date: null } } }, addresses: [], tags: [{ id: 1, name: 'friends' }], statistics: { number_of_calls: 1 }, url: `https://monica.example.com/api/contacts/${k}`, account: { id: 1 }, created_at: '2026-09-01T10:00:00Z', updated_at: t(k) });
  const contacts = Array.from({ length: 101 }, (_, k) => contact(k + 1));
  const ref = { id: 1, object: 'contact', first_name: 'First1' };
  const stamps = { created_at: '2026-09-02T10:00:00Z', updated_at: '2026-09-02T10:00:00Z' };
  const lists = {
    '/api/activities': [{ id: 1, object: 'activity', summary: 'Dinner', description: 'Made up.', happened_at: '2026-09-20', activity_type: { id: 3, name: 'ate at a restaurant' }, attendees: { total: 1, contacts: [ref] }, emotions: [], ...stamps }],
    '/api/notes': [{ id: 1, object: 'note', body: 'Likes tea.', is_favorited: true, favorited_at: '2026-09-03T10:00:00Z', contact: ref, ...stamps }, { id: 2, object: 'note', body: 'Moved house.', is_favorited: false, favorited_at: null, contact: ref, ...stamps }],
    '/api/reminders': [{ id: 1, object: 'reminder', title: 'Birthday', description: null, frequency_type: 'year', frequency_number: 1, initial_date: '2026-12-01', delible: true, contact: ref, ...stamps }],
    '/api/tasks': [{ id: 1, object: 'task', title: 'Send the photos', description: null, completed: false, completed_at: null, contact: ref, ...stamps }],
    '/api/calls': [{ id: 1, object: 'call', called_at: '2026-09-10T18:00:00Z', content: 'Caught up.', contact_called: true, contact: ref, ...stamps }],
    '/api/tags': [{ id: 1, object: 'tag', name: 'friends', name_slug: 'friends', ...stamps }],
  };
  const page = (rows, req) => {
    const limit = Number(req.query.get('limit') || 10); const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / limit));
    return { json: { data: rows.slice((p - 1) * limit, p * limit), links: {}, meta: { current_page: p, last_page: last, per_page: limit, total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { message: 'Unauthenticated.', error_code: 42 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/me') return { json: { data: { id: 1, object: 'user', first_name: 'Sam', email: 'sam@example.com' } } };
    if (req.path === '/api/contacts') {
      const rows = req.query.get('sort') === '-updated_at' ? [...contacts].sort((a, b) => b.updated_at.localeCompare(a.updated_at)) : contacts;
      return page(rows, req);
    }
    if (lists[req.path]) return page(lists[req.path], req);
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  const advance = () => { contacts.push(contact(102)); contacts[0].updated_at = t(103); lists['/api/tags'].push({ id: 2, object: 'tag', name: 'work', name_slug: 'work', ...stamps }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createMonicaApi, ORIGIN };
