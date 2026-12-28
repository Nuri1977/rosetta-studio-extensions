'use strict';
// Recorded Statistics Canada Web Data Service for the tests, written by hand
// in the shape of the documented API (statcan.gc.ca, Web Data Service user
// guide: getCodeSets, getAllCubesListLite, getChangedCubeList and
// getBulkVectorDataByRange); NOT captured from the real service. The tables,
// vectors and values in it are made up.

const ORIGIN = 'https://www150.statcan.gc.ca';
const P = '/t1/wds/rest';
const point = (refPer, value, released) => ({ refPer, refPer2: '', refPerRaw: refPer, refPerRaw2: '', value, decimals: 1, scalarFactorCode: 0, symbolCode: 0, statusCode: 0, securityLevelCode: 0, releaseTime: released, frequencyCode: 6 });

const createStatcanApi = () => {
  const vectors = { 41690973: { productId: 18100004, coordinate: '2.2.0.0.0.0.0.0.0.0', points: [point('2026-09-01', 163.2, '2026-10-21T08:30'), point('2026-10-01', 163.9, '2026-11-18T08:30')] }, 2062811: { productId: 14100287, coordinate: '1.1.1.1.1.1.0.0.0.0', points: [point('2026-11-01', 6.5, '2026-12-05T08:30')] } };
  const changed = { '2026-12-22': [{ productId: 18100004, releaseTime: '2026-12-22T08:30', responseStatusCode: 0 }], '2026-12-23': [{ productId: 14100287, releaseTime: '2026-12-23T08:30', responseStatusCode: 0 }, { productId: 36100434, releaseTime: '2026-12-23T08:30', responseStatusCode: 0 }] };
  const handler = (req) => {
    const op = req.path.slice(P.length + 1);
    if (op === 'getCodeSets') return { json: { status: 'SUCCESS', object: { scalar: [{ scalarFactorCode: 0, scalarFactorDescEn: 'units' }] } } };
    if (op === 'getAllCubesListLite') return { json: [{ productId: 18100004, cansimId: '326-0020', cubeTitleEn: 'Consumer Price Index, monthly, not seasonally adjusted', cubeTitleFr: 'Indice des prix à la consommation', cubeStartDate: '1914-01-01', cubeEndDate: '2026-11-01', releaseTime: '2026-12-16T08:30', archived: '2', subjectCode: ['1810'], surveyCode: ['2301'], frequencyCode: 6, corrections: [] }, { productId: 14100287, cansimId: '282-0087', cubeTitleEn: 'Labour force characteristics', cubeTitleFr: 'Caractéristiques de la population active', cubeStartDate: '1976-01-01', cubeEndDate: '2026-11-01', releaseTime: '2026-12-05T08:30', archived: '2', subjectCode: ['1410'], surveyCode: ['3701'], frequencyCode: 6, corrections: [] }] };
    const c = op.match(/^getChangedCubeList\/(\d{4}-\d{2}-\d{2})$/);
    if (c) return { json: { status: 'SUCCESS', object: changed[c[1]] || [] } };
    if (op === 'getBulkVectorDataByRange' && req.method === 'POST') {
      const { vectorIds, startDataPointReleaseDate: a, endDataPointReleaseDate: b } = req.body || {};
      if (!Array.isArray(vectorIds) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(b)) return { status: 400, json: { message: 'bad body' } };
      return { json: vectorIds.map((id) => (vectors[id] ? { status: 'SUCCESS', object: { responseStatusCode: 0, productId: vectors[id].productId, coordinate: vectors[id].coordinate, vectorId: Number(id), vectorDataPoint: vectors[id].points.filter((p) => p.releaseTime >= a && p.releaseTime <= b) } } : { status: 'FAILED', object: { vectorId: Number(id), responseStatusCode: 1 } })) };
    }
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { vectors[41690973].points.push(point('2026-11-01', 164.4, '2026-12-16T08:30')); vectors[41690973].points[1] = point('2026-10-01', 164.0, '2026-12-16T08:30'); } };
};

module.exports = { createStatcanApi, ORIGIN };
