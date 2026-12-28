'use strict';
// Recorded Semantic Scholar Academic Graph API for the tests, written by hand
// in the shape of its documentation (api.semanticscholar.org/api-docs/graph);
// NOT captured from the real API. Every value in it is made up.
//
// An optional key goes in x-api-key on api.semanticscholar.org/graph/v1.
// /paper/search/bulk takes query, fields, fieldsOfStudy,
// publicationDateOrYear (2026-01-01:) and sort, and answers { total, token,
// data } with token null on the last page; /paper/search answers { total,
// offset, data }; /author/{id} one author; /author/{id}/papers { offset, next,
// data } paged with limit and offset. A bad key answers 403 { message:
// 'Forbidden' }.

const ORIGIN = 'https://api.semanticscholar.org';
const KEY = 's2key0123456789abcdefABCDEF0123456789abc';

const createSemanticScholarApi = () => {
  let calls = 0;
  const papers = [
    { paperId: 'a1', title: 'Made-up Lakehouses', year: 2026, publicationDate: '2026-03-02', fieldsOfStudy: ['Computer Science'] },
    { paperId: 'a2', title: 'Made-up Warehouse Costs', year: 2026, publicationDate: '2026-06-10', fieldsOfStudy: ['Computer Science', 'Economics'] },
    { paperId: 'a3', title: 'Made-up Columnar Storage', year: 2026, publicationDate: '2026-09-21', fieldsOfStudy: ['Computer Science'] },
  ];
  const full = (p) => ({ ...p, venue: 'Made-up Conf', citationCount: 12, referenceCount: 30, influentialCitationCount: 2, isOpenAccess: p.paperId !== 'a2', openAccessPdf: p.paperId !== 'a2' ? { url: `https://arxiv.org/pdf/${p.paperId}`, status: 'GREEN' } : null, publicationTypes: ['Conference'], authors: [{ authorId: '1741101', name: 'Jane Doe' }], externalIds: { DOI: `10.0000/${p.paperId}`, ArXiv: '2603.00001', CorpusId: 1 }, url: `https://www.semanticscholar.org/paper/${p.paperId}`, abstract: 'Made up.' });
  const handler = (req) => {
    const q = req.query;
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { message: 'Forbidden' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { message: 'Too Many Requests. Please wait and try again or apply for a key for higher rate limits.', code: '429' } };
    if (req.path === '/graph/v1/paper/search') return { json: { total: papers.length, offset: 0, next: 1, data: [{ paperId: 'a1', title: 'Made-up Lakehouses' }] } };
    if (req.path === '/graph/v1/paper/search/bulk') {
      const from = (q.get('publicationDateOrYear') || '').replace(/:$/, '');
      if (q.get('sort') !== 'publicationDate:asc' || !/^\d{4}-\d\d-\d\d$/.test(from) || !q.get('fields').includes('publicationDate')) return { status: 400, json: { error: 'Unrecognized or unsupported parameters' } };
      const rows = papers.filter((p) => p.publicationDate >= from && (!q.get('fieldsOfStudy') || p.fieldsOfStudy.includes(q.get('fieldsOfStudy')))).map(full);
      if (!q.get('token') && rows.length > 2) return { json: { total: rows.length, token: 'TOKEN2', data: rows.slice(0, 2) } };
      return { json: { total: rows.length, token: null, data: q.get('token') === 'TOKEN2' ? rows.slice(2) : rows } };
    }
    const m = req.path.match(/^\/graph\/v1\/author\/(\d+)(\/papers)?$/);
    if (m && m[1] === '1741101') {
      if (!m[2]) return { json: { authorId: '1741101', name: 'Jane Doe', affiliations: ['Made-up University'], homepage: null, paperCount: 3, citationCount: 36, hIndex: 3, url: 'https://www.semanticscholar.org/author/1741101', externalIds: { ORCID: '0000-0000-0000-0001' } } };
      const offset = Number(q.get('offset') || 0);
      return { json: { offset, data: papers.map(full).map(({ abstract, ...p }) => p).slice(offset) } };
    }
    return { status: 404, json: { error: 'Author not found' } };
  };
  return { handler, advance: () => { papers.push({ paperId: 'a4', title: 'Made-up Query Planning', year: 2026, publicationDate: '2026-12-01', fieldsOfStudy: ['Computer Science'] }); } };
};

module.exports = { createSemanticScholarApi, ORIGIN, KEY };
