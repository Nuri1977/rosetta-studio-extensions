'use strict';
// Recorded DBnomics answers for the tests, written by hand in the shape of
// the DBnomics API v22 documentation (api.db.nomics.world/v22/apidocs); NOT
// captured from the real service. Every value in it is made up.
//
// /v22/providers lists the providers; /v22/datasets/{provider} pages its
// datasets with limit and offset; /v22/series?series_ids=a,b pages the
// series, with their observations as parallel lists when observations=1.
// Answers keep their list in docs with num_found, limit and offset, and an
// unknown provider is a 404 with a message.

const ORIGIN = 'https://api.db.nomics.world';

const createDbnomicsApi = () => {
  let lastYear = 2024;
  const SERIES = {
    'IMF/CPI/A.FR.PCPIEC_WT': { name: 'Annual - France - Weight', freq: 'annual', dims: { FREQ: 'A', REF_AREA: 'FR' } },
    'AMECO/ZUTN/EA19.1.0.0.0.ZUTN': { name: 'Euro area - Unemployment rate', freq: 'annual', dims: { geo: 'ea19', unit: '0-0-0-0' } },
  };
  const page = (list, req) => {
    const limit = Number(req.query.get('limit') || 50);
    const offset = Number(req.query.get('offset') || 0);
    return { docs: list.slice(offset, offset + limit), limit, num_found: list.length, offset };
  };
  const handler = (req) => {
    if (req.path === '/v22/providers') return { json: { providers: { docs: [
      { code: 'IMF', name: 'International Monetary Fund', region: 'World', website: 'https://www.imf.org/', terms_of_use: 'https://www.imf.org/external/terms.htm', indexed_at: '2026-12-20T05:10:22.311Z', converted_at: '2026-12-20T04:01:11Z', created_at: '2017-11-30T10:00:00Z' },
      { code: 'ECB', name: 'European Central Bank', region: 'EU', website: 'https://www.ecb.europa.eu/', indexed_at: '2026-12-21T05:10:22Z', converted_at: '2026-12-21T04:01:11Z', created_at: '2017-11-30T10:00:00Z' },
      { code: 'AMECO', name: 'Annual macro-economic database of the European Commission', region: 'EU', website: 'https://economy-finance.ec.europa.eu/', indexed_at: '2026-11-20T05:10:22Z', converted_at: '2026-11-20T04:01:11Z', created_at: '2018-01-10T10:00:00Z' },
    ], limit: 1000, num_found: 3, offset: 0 } } };
    const ds = req.path.match(/^\/v22\/datasets\/([^/]+)$/);
    if (ds) {
      const n = { IMF: 230, ECB: 40 }[ds[1]];
      if (!n) return { status: 404, json: { message: `Provider ${ds[1]} not found` } };
      return { json: { provider: { code: ds[1] }, datasets: page(Array.from({ length: n }, (_, i) => ({ code: `D${i}`, name: `Dataset ${i}`, nb_series: 10 + i, indexed_at: '2026-12-20T05:10:22Z', converted_at: '2026-12-20T04:01:11Z' })), req) } };
    }
    if (req.path !== '/v22/series') return { status: 404, json: { message: 'Not found' } };
    const ids = String(req.query.get('series_ids') || '').split(',');
    if (ids.some((id) => !SERIES[id])) return { status: 404, json: { message: `Series ${ids.find((id) => !SERIES[id])} not found` } };
    const withObs = req.query.get('observations') === '1';
    const docs = ids.map((id, n) => {
      const [p, d, s] = id.split('/');
      const doc = { provider_code: p, dataset_code: d, series_code: s, series_name: SERIES[id].name, '@frequency': SERIES[id].freq, dimensions: SERIES[id].dims, indexed_at: '2026-12-20T05:10:22Z' };
      if (withObs) {
        const years = Array.from({ length: lastYear - 1990 + 1 }, (_, i) => 1990 + i);
        Object.assign(doc, { period: years.map(String), period_start_day: years.map((y) => `${y}-01-01`), value: years.map((y) => (n === 0 && y === 1995 ? 'NA' : 100 + y - 1990 + n)) });
      }
      return doc;
    });
    return { json: { series: page(docs, req) } };
  };
  const advance = () => { lastYear += 1; };
  return { handler, advance };
};

module.exports = { createDbnomicsApi, ORIGIN };
