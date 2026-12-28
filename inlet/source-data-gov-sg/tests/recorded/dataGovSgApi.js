'use strict';
// Recorded data.gov.sg APIs for the tests, written by hand in the shape of
// the documented APIs (guide.data.gov.sg: the v2 catalog API's datasets and
// collections pages, and the datastore_search API with resource_id, limit and
// offset); NOT captured from the real service. The datasets and rows in it
// are made up.

const ORIGIN = 'https://data.gov.sg';
const META = 'https://api-production.data.gov.sg';

const createDataGovSgApi = () => {
  const ds = (id, name, at) => ({ datasetId: id, createdAt: '2023-05-01T08:00:00+08:00', name, status: 'active', format: 'CSV', lastUpdatedAt: at, managedByAgencyName: 'Sample Agency', coverageStart: '2010-01-01T00:00:00+08:00', coverageEnd: '2026-12-01T00:00:00+08:00' });
  const datasets = [ds('d_aaa111', 'Resale flat prices', '2026-12-20T10:00:00+08:00'), ds('d_bbb222', 'Rainfall by station', '2026-12-21T10:00:00+08:00'), ds('d_ccc333', 'Hawker centres', '2026-11-02T10:00:00+08:00')];
  const rows = { d_aaa111: [{ _id: 1, month: '2026-11', town: 'ANG MO KIO', resale_price: '512000' }, { _id: 2, month: '2026-11', town: 'BEDOK', resale_price: '468000' }] };
  const meta = (req) => {
    const page = Number(req.query.get('page')); const per = 2; // small pages, so the test pages
    if (!page) return { status: 400, json: { code: 1, data: null, errorMsg: 'page is required' } };
    if (req.path === '/v2/public/api/datasets') return { json: { code: 0, data: { datasets: datasets.slice((page - 1) * per, page * per), pages: Math.ceil(datasets.length / per), rowCount: datasets.length }, errorMsg: '' } };
    if (req.path === '/v2/public/api/collections') return { json: { code: 0, data: { collections: [{ collectionId: '189', createdAt: '2023-05-01T08:00:00+08:00', name: 'HDB resale prices', description: 'Resale prices of flats', lastUpdatedAt: '2026-12-20T10:00:00+08:00', frequency: 'monthly', sources: ['Housing and Development Board'], managedByAgencyName: 'Housing and Development Board', childDatasets: ['d_aaa111'] }], pages: 1 }, errorMsg: '' } };
    return { status: 404, json: { code: 404, errorMsg: 'Not Found' } };
  };
  const action = (req) => {
    if (req.path !== '/api/action/datastore_search') return { status: 404, json: { success: false, error: { message: 'Not Found' } } };
    const r = rows[req.query.get('resource_id')];
    if (!r) return { status: 404, json: { success: false, error: { __type: 'Not Found Error', message: 'Resource not found' } } };
    const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit'));
    return { json: { help: '', success: true, result: { resource_id: req.query.get('resource_id'), fields: [{ id: '_id', type: 'int4' }], records: r.slice(off, off + lim), total: r.length, limit: lim, offset: off } } };
  };
  return { meta, action, advance: () => { rows.d_aaa111.push({ _id: 3, month: '2026-12', town: 'CLEMENTI', resale_price: '530000' }); datasets.push(ds('d_ddd444', 'Bus stops', '2026-12-26T10:00:00+08:00')); } };
};

module.exports = { createDataGovSgApi, ORIGIN, META };
