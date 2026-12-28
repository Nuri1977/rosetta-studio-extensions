'use strict';
// Recorded Zenodo answers for the tests, written by hand in the shape of the
// Zenodo REST API documentation (developers.zenodo.org); NOT captured from
// the real service. Every record, person and community in it is made up.
//
// Searches are { hits: { hits, total }, links: { self, next } } with next an
// absolute link while there is one; a community is one object; depositions
// are a plain list paged by page and size. A bad token is a 401
// { status, message }. One 429 on the way.

const ORIGIN = 'https://zenodo.org';
const TOKEN = 'recordedZenodoToken000000000000000000000000000000000000000000aa';
const T0 = Date.UTC(2026, 0, 1);
const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');

const createZenodoApi = () => {
  let calls = 0;
  const record = (k) => ({ id: 10000 + k, recid: String(10000 + k), doi: `10.5281/zenodo.${10000 + k}`, conceptdoi: '10.5281/zenodo.9999', conceptrecid: '9999', created: iso(T0 - 40 * 86400000), updated: iso(T0 - k * 3600000), metadata: { title: `Sample dataset ${k}`, publication_date: '2025-11-02', resource_type: { type: 'dataset', title: 'Dataset' }, access_right: 'open', license: { id: 'cc-by-4.0' }, version: 'v1', creators: [{ name: 'Doe, Sample', affiliation: 'Recorded University' }, { name: 'Roe, Example' }], keywords: ['sample', 'recorded'] }, stats: { downloads: k * 3, unique_downloads: k * 2, views: k * 10, unique_views: k * 5 }, files: [{ id: `f${k}a`, key: 'data.csv', size: 2048, checksum: 'md5:0000', links: { self: `https://zenodo.org/api/records/${10000 + k}/files/data.csv/content` } }, ...(k % 2 ? [{ id: `f${k}b`, key: 'README.md', size: 512, checksum: 'md5:1111', links: { self: `https://zenodo.org/api/records/${10000 + k}/files/README.md/content` } }] : [])], links: { html: `https://zenodo.org/records/${10000 + k}` } });
  const records = Array.from({ length: 60 }, (_, k) => record(k + 1));
  const deps = Array.from({ length: 4 }, (_, k) => ({ id: 20000 + k, title: `My upload ${k}`, state: k ? 'done' : 'unsubmitted', submitted: k > 0, created: iso(T0), modified: iso(T0), doi: k ? `10.5281/zenodo.${20000 + k}` : '', conceptrecid: '19999', metadata: { publication_date: '2025-12-01', upload_type: 'software' }, links: { html: `https://zenodo.org/deposit/${20000 + k}` } }));
  const handler = (req) => {
    const auth = req.headers.authorization;
    if (auth && auth !== `Bearer ${TOKEN}`) return { status: 401, json: { status: 401, message: 'The server could not verify that you are authorized to access the URL requested.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too many requests' } };
    if (req.path === '/api/communities/recorded-lab/records' || req.path === '/api/records') {
      const q = req.query.get('q') || '';
      const m = q.match(/updated:\[(\d{4}-\d{2}-\d{2}) TO \*\]/);
      const from = m ? m[1] : '0000';
      const rows = records.filter((r) => r.updated.slice(0, 10) >= from && (req.path.includes('recorded-lab') || q.includes('glacier'))).sort((a, b) => (a.updated < b.updated ? -1 : 1));
      const size = Math.min(Number(req.query.get('size') || 10), 25); const p = Number(req.query.get('page') || 1);
      let next;
      if (p * size < rows.length) { const u = new URL(`${ORIGIN}${req.path}`); req.query.forEach((v, k) => u.searchParams.set(k, v)); u.searchParams.set('page', String(p + 1)); next = u.toString(); }
      return { json: { hits: { hits: rows.slice((p - 1) * size, p * size), total: rows.length }, links: { self: `${ORIGIN}${req.path}`, ...(next ? { next } : {}) }, aggregations: {} } };
    }
    if (req.path === '/api/communities/recorded-lab') return { json: { id: '0b5f6d8e-0000-4000-8000-000000000001', slug: 'recorded-lab', created: iso(T0 - 400 * 86400000), updated: iso(T0), metadata: { title: 'Recorded Lab', description: 'A made-up community.', type: { id: 'organization' }, website: 'https://lab.example' }, links: { self_html: 'https://zenodo.org/communities/recorded-lab' } } };
    if (req.path === '/api/deposit/depositions') {
      if (!auth) return { status: 401, json: { status: 401, message: 'Unauthorized' } };
      const size = Number(req.query.get('size') || 10); const p = Number(req.query.get('page') || 1);
      return { json: deps.slice((p - 1) * size, p * size) };
    }
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  const advance = () => { records[1].updated = iso(T0 + 3600000); records[1].stats.downloads = 999; };
  return { token: TOKEN, handler, advance };
};

module.exports = { createZenodoApi, ORIGIN };
