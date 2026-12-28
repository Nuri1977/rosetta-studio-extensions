'use strict';
// Recorded Socrata SODA API for the tests, written by hand in the shape of
// the documented API (dev.socrata.com: the SODA 2.1 resource endpoint with
// system fields, the views metadata endpoint and the Discovery catalog API);
// NOT captured from a real portal. Every row, name and id in it is made up.

const ORIGIN = 'https://data.example.gov';
const ID = 'abcd-1234';
const row = (n, created, updated, extra = {}) => ({ ':id': `row-${n}`, ':created_at': created, ':updated_at': updated, ':version': `rv-${n}`, permit_number: `P-${n}`, work_type: 'Repair', fee: String(100 * n), ...extra });

const createSocrataApi = () => {
  let rows = [row(1, '2026-11-20T09:00:00.000Z', '2026-11-20T09:00:00.000Z'), row(2, '2026-12-02T10:00:00.000Z', '2026-12-05T08:30:00.000Z'), row(3, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z')];
  const handler = (req) => {
    if (req.path === `/api/views/${ID}.json`) return { json: { id: ID, name: 'Building Permits', description: 'Made-up permits', category: 'Buildings', attribution: 'Demo City', createdAt: 1700000000, rowsUpdatedAt: 1766000000, viewLastModified: 1766000000, viewCount: 42, downloadCount: 7, columns: [{ fieldName: 'permit_number', dataTypeName: 'text' }] } };
    if (req.path.startsWith('/api/views/')) return { status: 404, json: { code: 'not_found', error: true, message: 'Cannot find view with id nope-0000' } };
    if (req.path === `/resource/${ID}.json`) {
      if (req.query.get('$select') !== ':*,*') return { status: 400, json: { message: 'expected system fields' } };
      const w = req.query.get('$where'); const m = w && w.match(/^:updated_at >= '([^']+)'$/);
      if (w && !m) return { status: 400, json: { message: `bad where ${w}` } };
      const from = m ? Date.parse(`${m[1]}Z`) : -Infinity;
      const off = Number(req.query.get('$offset')); const lim = Number(req.query.get('$limit'));
      const out = rows.filter((r) => Date.parse(r[':updated_at']) >= from).sort((a, b) => a[':updated_at'].localeCompare(b[':updated_at']));
      return { json: out.slice(off, off + lim) };
    }
    if (req.path === '/api/catalog/v1') {
      if (req.query.get('domains') !== 'data.example.gov') return { status: 400, json: { error: 'domain' } };
      const results = [{ resource: { id: ID, name: 'Building Permits', type: 'dataset', description: 'Made-up permits', createdAt: '2023-11-14T22:13:20.000Z', updatedAt: '2026-12-10T12:00:00.000Z', data_updated_at: '2026-12-10T12:00:00.000Z', download_count: 7, page_views: { page_views_total: 42 } }, classification: { domain_category: 'Buildings', domain_tags: ['permits'] }, permalink: `https://data.example.gov/d/${ID}` },
        { resource: { id: 'wxyz-9876', name: 'Street Trees', type: 'dataset', description: 'Made-up trees', createdAt: '2024-03-01T00:00:00.000Z', updatedAt: '2026-10-01T00:00:00.000Z', data_updated_at: '2026-10-01T00:00:00.000Z', download_count: 3, page_views: { page_views_total: 10 } }, classification: { domain_category: 'Environment', domain_tags: [] }, permalink: 'https://data.example.gov/d/wxyz-9876' }];
      const off = Number(req.query.get('offset'));
      return { json: { results: results.slice(off, off + Number(req.query.get('limit'))), resultSetSize: results.length } };
    }
    return { status: 404, json: { message: 'not found' } };
  };
  return { handler, advance: () => { rows = rows.map((r) => (r[':id'] === 'row-1' ? { ...r, ':updated_at': '2026-12-20T15:00:00.000Z', fee: '150' } : r)); rows.push(row(4, '2026-12-22T09:00:00.000Z', '2026-12-22T09:00:00.000Z')); } };
};

module.exports = { createSocrataApi, ORIGIN, ID };
