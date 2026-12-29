'use strict';
// Recorded DataCite answers for the tests, written by hand in the shape of
// the DataCite REST API documentation (support.datacite.org/docs/api, JSON:API
// with cursor paging); NOT captured from the real service. Every DOI in it is
// made up.
//
// Lists are { data: [{ id, type, attributes, relationships }], meta: { total },
// links: { self, next } }; a single record is { data: {...} }. An unknown ID
// is a 404 { errors: [{ status, title }] }. One 429 on the way.

const ORIGIN = 'https://api.datacite.org';
const DAY = 86400000;

const createDataCiteApi = (now) => {
  let calls = 0;
  const dois = [];
  const make = (k, updated) => ({ id: `10.5072/sample.${k}`, type: 'dois', attributes: { doi: `10.5072/sample.${k}`, prefix: '10.5072', suffix: `sample.${k}`, url: `https://repo.sample.test/records/${k}`, publisher: 'Sample Repository', publicationYear: 2026, types: { resourceTypeGeneral: k % 4 ? 'Dataset' : 'Software', resourceType: '' }, state: 'findable', version: '1.0', language: 'en', titles: [{ title: `Sample dataset ${k}` }], creators: [{ name: 'Sampler, Ada', nameType: 'Personal' }], subjects: [], rightsList: [{ rights: 'Creative Commons Attribution 4.0 International' }], relatedIdentifiers: [], citationCount: k % 3, viewCount: 10, downloadCount: 2, created: new Date(updated - DAY).toISOString(), registered: new Date(updated - DAY).toISOString(), updated: new Date(updated).toISOString() }, relationships: { client: { data: { id: 'sample.repo', type: 'clients' } }, provider: { data: { id: 'sample', type: 'providers' } } } });
  for (let k = 1; k <= 1500; k += 1) dois.push(make(k, now - (k % 10) * DAY - k * 1000));
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too many requests' }] } };
    if (req.path === '/dois') {
      if (req.query.get('client-id') !== 'sample.repo') return { json: { data: [], meta: { total: 0 }, links: {} } };
      const m = (req.query.get('query') || '').match(/^updated:\[(\d{4}-\d{2}-\d{2}) TO \*\]$/);
      const since = m ? Date.parse(`${m[1]}T00:00:00Z`) : 0;
      const size = Number(req.query.get('page[size]') ?? 25);
      const all = dois.filter((d) => Date.parse(d.attributes.updated) >= since).sort((x, y) => x.id.localeCompare(y.id));
      const cursor = req.query.get('page[cursor]');
      const from = cursor && cursor !== '1' ? Number(cursor) : 0;
      const data = all.slice(from, from + size);
      const next = from + size < all.length ? `${ORIGIN}/dois?client-id=sample.repo&query=${encodeURIComponent(req.query.get('query'))}&page%5Bsize%5D=${size}&page%5Bcursor%5D=${from + size}` : undefined;
      return { json: { data, meta: { total: all.length }, links: { self: `${ORIGIN}/dois`, ...(next ? { next } : {}) } } };
    }
    if (req.path === '/clients/sample.repo') return { json: { data: { id: 'sample.repo', type: 'clients', attributes: { name: 'Sample Repository', symbol: 'SAMPLE.REPO', clientType: 'repository', url: 'https://repo.sample.test', domains: '*', isActive: true, created: '2015-01-01T00:00:00Z', updated: '2026-01-01T00:00:00Z' }, relationships: { provider: { data: { id: 'sample', type: 'providers' } } } } } };
    return { status: 404, json: { errors: [{ status: '404', title: 'The resource you are looking for doesn\'t exist.' }] } };
  };
  const advance = () => { dois[0].attributes.updated = new Date(now).toISOString(); dois.push(make(1501, now)); };
  return { handler, advance };
};

module.exports = { createDataCiteApi, ORIGIN };
