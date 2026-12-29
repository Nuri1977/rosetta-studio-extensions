'use strict';
// Recorded Crossref answers for the tests, written by hand in the shape of
// the Crossref REST API documentation (api.crossref.org/swagger-ui); NOT
// captured from the real service. Every name in it is made up.
//
// Answers are { status: 'ok', message-type, message }; works lists are
// message.items with message.next-cursor (deep paging from cursor=*).
// A missing member is a 404 with plain text "Resource not found.". One 429.

const ORIGIN = 'https://api.crossref.org';
const T0 = Date.UTC(2026, 0, 1);
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createCrossrefApi = () => {
  let calls = 0;
  const works = [];
  for (let k = 1; k <= 2400; k += 1) {
    const t = T0 - (2400 - k) * 1800000;
    works.push({ DOI: `10.5555/rec.${k}`, title: [`Recorded article ${k}`], type: 'journal-article', publisher: 'Recorded Press', 'container-title': ['Journal of Records'], ISSN: ['1234-5678'], issued: { 'date-parts': [[2025, 6, 1]] }, created: { 'date-time': iso(t - 86400000) }, deposited: { 'date-time': iso(t) }, indexed: { 'date-time': iso(t), timestamp: t }, 'references-count': k % 40, 'is-referenced-by-count': k % 7, URL: `https://doi.org/10.5555/rec.${k}`, language: 'en', author: [{ given: 'Ana', family: `Writer${k % 50}`, sequence: 'first' }], license: [], funder: [] });
  }
  const member = { id: 7777, 'primary-name': 'Recorded Press', location: 'Skopje, MK', names: ['Recorded Press'], counts: { 'total-dois': 2400, 'current-dois': 300, 'backfile-dois': 2100 }, coverage: { 'abstracts-current': 0.5 }, 'last-status-check-time': T0, prefix: [{ value: '10.5555', name: 'Recorded Press', 'public-references': true, 'reference-visibility': 'open' }, { value: '10.5556', name: 'Recorded Books', 'public-references': false, 'reference-visibility': 'limited' }] };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    if (req.path === '/members/7777') return { json: { status: 'ok', 'message-type': 'member', 'message-version': '1.0.0', message: member } };
    if (req.path === '/members/7777/works') {
      const from = ((req.query.get('filter') || '').match(/from-index-date:([0-9-]+)/) || [])[1] || '0000';
      const rows = works.filter((w) => w.indexed['date-time'].slice(0, 10) >= from);
      const rowsN = Number(req.query.get('rows')); const c = req.query.get('cursor'); const at = c === '*' ? 0 : Number(c.slice(3));
      return { json: { status: 'ok', 'message-type': 'work-list', message: { 'total-results': rows.length, 'items-per-page': rowsN, 'next-cursor': `DXF${at + rowsN}`, items: rows.slice(at, at + rowsN) } } };
    }
    return { status: 404, headers: { 'content-type': 'text/plain' }, text: 'Resource not found.' };
  };
  const advance = () => { works.push({ ...works[0], DOI: '10.5555/rec.new', indexed: { 'date-time': iso(T0 + 3600000) } }); };
  return { handler, advance };
};

module.exports = { createCrossrefApi, ORIGIN };
