'use strict';
// Recorded Open Library API for the tests, written by hand in the shape of
// its documentation (openlibrary.org/developers/api); NOT captured from the
// real API. Every value in it is made up.
//
// No key. /search.json takes q, page, limit and fields and answers { numFound,
// docs }; /subjects/{name}.json takes limit and offset and answers { works };
// /trending/daily.json answers { works }; /recentchanges/YYYY/MM/DD.json takes
// limit and offset and answers a bare list of changes with times in UTC
// written without a zone.

const ORIGIN = 'https://openlibrary.org';

const createOpenLibraryApi = () => {
  let days = 3;
  const handler = (req) => {
    const q = req.query;
    if (req.path === '/search.json') {
      if (!q.get('q') || !q.get('fields')) return { status: 400, json: { error: 'q is required' } };
      const all = [1, 2, 3].map((i) => ({ key: `/works/OL${i}W`, title: `Dune ${i}`, author_name: ['Frank Herbert'], author_key: ['OL1A'], first_publish_year: 1964 + i, edition_count: 10 * i, language: ['eng'], subject: ['Science fiction'], isbn: [`97800000000${i}`], publisher: ['Ace'], number_of_pages_median: 400 + i, ebook_access: 'borrowable', ratings_average: 4.2, ratings_count: 900, want_to_read_count: 5000, cover_i: 1000 + i }));
      const page = Number(q.get('page') || 1); const limit = Number(q.get('limit'));
      return { json: { numFound: all.length, start: (page - 1) * limit, docs: all.slice((page - 1) * limit, page * limit) } };
    }
    const s = req.path.match(/^\/subjects\/([a-z_]+)\.json$/);
    if (s) {
      const works = { science_fiction: [{ key: '/works/OL1W', title: 'Dune 1', edition_count: 10, cover_id: 1001, authors: [{ key: '/authors/OL1A', name: 'Frank Herbert' }], first_publish_year: 1965, subject: ['Science fiction'], has_fulltext: true, ia: 'dune0000herb', availability: { status: 'borrow_available' } }, { key: '/works/OL9W', title: 'Foundation', edition_count: 80, cover_id: 9, authors: [{ key: '/authors/OL9A', name: 'Isaac Asimov' }], first_publish_year: 1951, subject: [], has_fulltext: false, ia: null, availability: null }], fantasy: [{ key: '/works/OL5W', title: 'A Wizard of Earthsea', edition_count: 60, cover_id: 5, authors: [{ key: '/authors/OL5A', name: 'Ursula K. Le Guin' }], first_publish_year: 1968, subject: ['Fantasy'], has_fulltext: true, ia: 'wizard', availability: null }] }[s[1]];
      if (!works) return { json: { key: `/subjects/${s[1]}`, name: s[1], work_count: 0, works: [] } };
      const o = Number(q.get('offset') || 0); const l = Number(q.get('limit'));
      return { json: { key: `/subjects/${s[1]}`, name: s[1], work_count: works.length, works: works.slice(o, o + l) } };
    }
    if (req.path === '/trending/daily.json') return { json: { query: '/trending/daily', works: [{ key: '/works/OL1W', title: 'Dune 1', author_name: ['Frank Herbert'], author_key: ['OL1A'], first_publish_year: 1965, edition_count: 10, cover_i: 1001 }, { key: '/works/OL7W', title: 'Atomic Habits', author_name: ['James Clear'], author_key: ['OL7A'], first_publish_year: 2018, edition_count: 30, cover_i: 7 }].slice(0, Number(q.get('limit') || 100)) } };
    const r = req.path.match(/^\/recentchanges\/(\d{4})\/(\d{2})\/(\d{2})\.json$/);
    if (r) {
      const d = Number(r[3]); const ok = r[1] === '2026' && r[2] === '12' && d >= 20 && d < 20 + days;
      const list = ok ? [15, 9].map((h) => ({ id: `${d}${h}`, kind: h === 9 ? 'add-book' : 'edit-book', timestamp: `2026-12-${r[3]}T${String(h).padStart(2, '0')}:00:00.123456`, comment: 'import new book', author: { key: '/people/ImportBot' }, ip: null, changes: [{ key: `/books/OL${d}${h}M`, revision: 1 }], data: {} })) : [];
      const o = Number(q.get('offset') || 0);
      return { json: list.slice(o, o + Number(q.get('limit'))) };
    }
    return { status: 404, json: { error: 'notfound' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createOpenLibraryApi, ORIGIN };
