'use strict';
// Recorded OpenAlex answers for the tests, written by hand in the shape of
// the OpenAlex API documentation (docs.openalex.org); NOT captured from the
// real service. Every name in it is made up.
//
// Lists are { meta: { count, per_page, next_cursor }, results }; cursor
// paging starts at cursor=* and ends when next_cursor is null. A missing
// entity is a 404 { error, message }. One 429 on the way.

const ORIGIN = 'https://api.openalex.org';
const INST = 'I136199984';
const day = (k) => new Date(Date.UTC(2025, 0, 1) + k * 86400000).toISOString().slice(0, 10);

const createOpenalexApi = () => {
  let calls = 0;
  const works = [];
  for (let k = 1; k <= 450; k += 1) works.push({ id: `https://openalex.org/W${4000 + k}`, doi: `https://doi.org/10.5555/rec.${k}`, title: `Recorded study ${k}`, publication_year: 2025, publication_date: day(k % 300), type: 'article', language: 'en', cited_by_count: k % 17, is_retracted: false, open_access: { is_oa: k % 2 === 0, oa_status: k % 2 ? 'closed' : 'gold' }, primary_location: { source: { id: 'https://openalex.org/S99', display_name: 'Journal of Records' } }, primary_topic: { display_name: 'Data engineering' }, authorships: [{ author_position: 'first', author: { id: `https://openalex.org/A${k % 230 + 1}`, display_name: `Author ${k % 230 + 1}`, orcid: null }, institutions: [{ id: `https://openalex.org/${INST}` }], is_corresponding: true, raw_affiliation_strings: ['Recorded University'] }, { author_position: 'last', author: { id: 'https://openalex.org/A999', display_name: 'Guest Author', orcid: 'https://orcid.org/0000-0000-0000-0001' }, institutions: [], is_corresponding: false, raw_affiliation_strings: [] }], updated_date: '2026-01-02T03:04:05.123456', created_date: day(k % 300) });
  const authors = [];
  for (let k = 1; k <= 230; k += 1) authors.push({ id: `https://openalex.org/A${k}`, orcid: null, display_name: `Author ${k}`, works_count: k, cited_by_count: k * 3, summary_stats: { h_index: k % 9, i10_index: k % 4 }, updated_date: '2026-01-02T03:04:05.123456', created_date: '2023-07-21' });
  const institution = { id: `https://openalex.org/${INST}`, ror: 'https://ror.org/00rec0000', display_name: 'Recorded University', country_code: 'MK', type: 'education', homepage_url: 'https://uni.example', works_count: 450, cited_by_count: 3600, summary_stats: { h_index: 30 }, updated_date: '2026-01-02T03:04:05.123456', created_date: '2016-06-24' };
  const list = (rows, req) => {
    const per = Number(req.query.get('per-page')); const c = req.query.get('cursor');
    const at = c === '*' ? 0 : Number(String(c).slice(1));
    return { json: { meta: { count: rows.length, per_page: per, next_cursor: at + per < rows.length ? `c${at + per}` : null }, results: rows.slice(at, at + per) } };
  };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests', message: 'Slow down' } };
    if (req.path === `/institutions/${INST}`) return { json: institution };
    if (req.path.startsWith('/institutions/')) return { status: 404, json: { error: 'Not found', message: 'This entity does not exist' } };
    const f = req.query.get('filter') || '';
    if (req.path === '/works') {
      if (!f.includes(`authorships.institutions.lineage:${INST}`)) return { status: 403, json: { error: 'Invalid query parameters error.', message: 'bad filter' } };
      const from = (f.match(/from_publication_date:([0-9-]+)/) || [])[1] || '0000';
      return list(works.filter((w) => w.publication_date >= from), req);
    }
    if (req.path === '/authors') return list(f === `last_known_institutions.id:${INST}` ? authors : [], req);
    return { status: 404, json: { error: 'Not found', message: 'no such path' } };
  };
  const advance = () => { works.push({ ...works[0], id: 'https://openalex.org/W9999', title: 'A late study', publication_date: day(299) }); };
  return { handler, advance };
};

module.exports = { createOpenalexApi, ORIGIN };
