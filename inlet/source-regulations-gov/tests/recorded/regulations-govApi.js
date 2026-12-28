'use strict';
// Recorded Regulations.gov answers for the tests, written by hand in the
// shape of the Regulations.gov API v4 documentation (open.gsa.gov/api/
// regulationsgov); NOT captured from the real service. Every document,
// comment and docket in it is made up.
//
// /documents, /comments and /dockets are { data: [{ id, type, attributes,
// links }], meta: { totalElements, totalPages, pageSize, pageNumber,
// hasNextPage, ... } }. They take filter[agencyId], filter[lastModifiedDate]
// [ge] and [le] ("yyyy-MM-dd HH:mm:ss"), sort, page[size] (at most 250) and
// page[number] (at most 20). The key goes in the X-Api-Key header; a wrong
// one is a 403 { error: { code, message } }.

const ORIGIN = 'https://api.regulations.gov';
const KEY = 'Sample0123456789Sample0123456789Sample01';
const DAY = 86400000;

const createRegulationsGovApi = (today) => {
  const t0 = today - 20 * DAY;
  const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
  const docs = Array.from({ length: 300 }, (_, k) => ({ id: `EPA-HQ-OAR-2026-0001-${String(k).padStart(4, '0')}`, type: 'documents', attributes: { documentType: k % 3 ? 'Supporting & Related Material' : 'Proposed Rule', lastModifiedDate: iso(t0 + k * 1800000), frDocNum: k % 3 ? null : `2026-${10000 + k}`, withdrawn: false, agencyId: k % 10 ? 'EPA' : 'FDA', commentEndDate: k % 3 ? null : '2027-02-01T04:59:59Z', title: `Sample document ${k}`, postedDate: '2026-12-01T05:00:00Z', docketId: 'EPA-HQ-OAR-2026-0001', subtype: null, commentStartDate: k % 3 ? null : '2026-12-01T05:00:00Z', openForComment: k % 3 === 0, objectId: `09000064${k}` }, links: { self: `${ORIGIN}/v4/documents/${k}` } }));
  const comments = Array.from({ length: 60 }, (_, k) => ({ id: `EPA-HQ-OAR-2026-0001-C${k}`, type: 'comments', attributes: { agencyId: 'EPA', documentType: 'Public Submission', lastModifiedDate: iso(t0 + 3 * DAY + k * 3 * 3600000), objectId: `0900006c${k}`, postedDate: '2026-12-10T05:00:00Z', title: `Comment from Sample Person ${k}`, withdrawn: k === 7, highlightedContent: '' }, links: {} }));
  const dockets = Array.from({ length: 12 }, (_, k) => ({ id: `EPA-HQ-OAR-2026-${String(k).padStart(4, '0')}`, type: 'dockets', attributes: { docketType: k % 2 ? 'Nonrulemaking' : 'Rulemaking', lastModifiedDate: iso(t0 + k * DAY), agencyId: 'EPA', title: `Sample docket ${k}`, objectId: `0b000064${k}`, highlightedContent: '' }, links: {} }));
  const sets = { '/v4/documents': docs, '/v4/comments': comments, '/v4/dockets': dockets };
  const parse = (s) => (s ? Date.parse(`${s.replace(' ', 'T')}Z`) : null);
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied.' } } };
    const set = sets[req.path];
    if (!set) return { status: 404, json: { errors: [{ status: '404', title: 'Not Found', detail: 'No such path' }] } };
    const size = Number(req.query.get('page[size]') || 25); const page = Number(req.query.get('page[number]') || 1);
    if (size > 250 || size < 5 || page > 20) return { status: 400, json: { errors: [{ status: '400', title: 'Bad Request', detail: 'page[size] must be 5 to 250 and page[number] at most 20' }] } };
    const ge = parse(req.query.get('filter[lastModifiedDate][ge]')); const le = parse(req.query.get('filter[lastModifiedDate][le]'));
    const agency = req.query.get('filter[agencyId]');
    const list = set.filter((r) => (!agency || r.attributes.agencyId === agency) && (ge === null || Date.parse(r.attributes.lastModifiedDate) >= ge) && (le === null || Date.parse(r.attributes.lastModifiedDate) <= le))
      .sort((x, y) => (x.attributes.lastModifiedDate < y.attributes.lastModifiedDate ? -1 : 1));
    const pages = Math.ceil(list.length / size);
    return { json: { data: list.slice((page - 1) * size, page * size), meta: { aggregations: {}, filters: {}, hasNextPage: page < pages, hasPreviousPage: page > 1, numberOfElements: Math.min(size, Math.max(0, list.length - (page - 1) * size)), pageNumber: page, pageSize: size, totalElements: list.length, totalPages: pages, firstPage: page === 1, lastPage: page >= pages } } };
  };
  const advance = () => {
    const now = iso(Date.now() - 60000);
    docs[11].attributes = { ...docs[11].attributes, lastModifiedDate: now, withdrawn: true };
    docs[21].attributes = { ...docs[21].attributes, lastModifiedDate: now };
    comments.push({ ...comments[0], id: 'EPA-HQ-OAR-2026-0001-C60', attributes: { ...comments[0].attributes, lastModifiedDate: now, title: 'Comment from Sample Person 60' } });
  };
  return { handler, advance };
};

module.exports = { createRegulationsGovApi, ORIGIN, KEY };
