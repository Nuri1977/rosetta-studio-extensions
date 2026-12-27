'use strict';
// Recorded pretalx REST API for the tests, written by hand in the shape of
// pretalx's API documentation; NOT captured from a real event. Every speaker
// in it is made up.
//
// Authorization: Token <token>. Lists take page_size and page and answer
// { count, next, previous, results } with next an absolute URL; some texts are
// one string for each language; errors are { detail }.

const ORIGIN = 'https://cfp.example.org';
const TOKEN = 'pretalx_recorded_token';
const T0 = Date.parse('2026-09-01T00:00:00Z');
const at = (h) => new Date(T0 + h * 3600000).toISOString().replace('.000Z', '+00:00');

const createPretalxApi = () => {
  let calls = 0;
  const sub = (k, state = 'submitted') => ({ code: `S${String(k).padStart(4, '0')}X`, speakers: [`SP${k % 40}`], title: k % 2 ? `Talk ${k}` : { en: `Talk ${k}`, de: `Vortrag ${k}` }, submission_type: { id: 1, name: { en: 'Talk' } }, track: k % 3 ? { id: 2, name: { en: 'Data' } } : null, state, pending_state: null, abstract: `Abstract ${k}`, description: '', duration: k % 4 ? 30 : 45, slot_count: 1, do_not_record: k % 10 === 0, is_featured: false, content_locale: 'en', tags: k % 5 ? [] : ['dbt'], created: at(k) });
  const submissions = Array.from({ length: 230 }, (_, i) => sub(i + 1, i % 3 ? 'submitted' : 'accepted'));
  const speakers = Array.from({ length: 40 }, (_, i) => ({ code: `SP${i}`, name: `Speaker ${i}`, email: `speaker${i}@example.com`, biography: 'Data engineer', submissions: [], locale: 'en', has_arrived: false, avatar: null }));
  const reviews = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, submission: sub(i + 1).code, user: 'reviewer1', text: 'Good fit', score: 2 + (i % 3), created: at(100 + i), updated: at(100 + i), scores: [] }));
  const rooms = [{ id: 1, name: { en: 'Main hall', de: 'Großer Saal' }, description: null, capacity: 300, position: 0 }, { id: 2, name: { de: 'Werkstatt' }, description: { en: 'Workshops' }, capacity: 40, position: 1 }];
  const tags = [{ id: 1, tag: 'dbt', description: { en: 'About dbt' }, color: '#ff694b', is_public: true }];
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { detail: 'Service unavailable' } };
    const size = Number(req.query.get('page_size') || 25);
    const page = Number(req.query.get('page') || 1);
    const list = (rows) => {
      const q = new URLSearchParams(req.query); q.set('page', String(page + 1));
      return { json: { count: rows.length, next: page * size < rows.length ? `${ORIGIN}${req.path}?${q}` : null, previous: null, results: rows.slice((page - 1) * size, page * size) } };
    };
    switch (req.path) {
      case '/api/events/democon/': return { json: { name: { en: 'DemoCon 2027' }, slug: 'democon', is_public: true, date_from: '2027-03-01', date_to: '2027-03-02', timezone: 'Europe/Berlin' } };
      case '/api/events/democon/submissions/': return list(submissions);
      case '/api/events/democon/speakers/': return list(speakers);
      case '/api/events/democon/reviews/': return list(reviews);
      case '/api/events/democon/rooms/': return list(rooms);
      case '/api/events/democon/tags/': return list(tags);
      default: return { status: 404, json: { detail: 'Not found.' } };
    }
  };
  const advance = () => { submissions[1] = sub(2, 'rejected'); submissions.push(sub(231)); speakers[0].has_arrived = true; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createPretalxApi, ORIGIN };
