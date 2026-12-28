'use strict';
// Recorded DPLA answers for the tests, written by hand in the shape of the
// DPLA API v2 documentation (pro.dp.la/developers); NOT captured from the
// real service. Every item in it is made up.
//
// /v2/items is { count, start, limit, docs: [...], facets }; page_size is
// at most 500. The key goes in the api_key query parameter; a wrong one is a
// 401 { message }. Metadata fields hold one value or a list.

const ORIGIN = 'https://api.dp.la';
const KEY = '0123456789abcdef0123456789abcdef';

const createDplaApi = () => {
  let n = 1100;
  const doc = (i) => ({ id: `sample${String(i).padStart(28, '0')}`, '@id': `http://dp.la/api/items/sample${i}`, dataProvider: { name: `Sample Library ${i % 5}` }, provider: { name: i % 2 ? 'Smithsonian Institution' : 'Other Hub', '@id': 'http://dp.la/api/contributor/sample' }, isShownAt: `https://example.org/items/${i}`, object: `https://example.org/thumbs/${i}.jpg`, ingestDate: '2024-05-01T10:00:00Z', rights: 'http://rightsstatements.org/vocab/NoC-US/1.0/', sourceResource: { title: i % 3 ? `Sample photograph ${i}` : [`Sample photograph ${i}`, 'Alternate title'], description: 'A made-up item', date: i % 2 ? { displayDate: '1898', begin: '1898', end: '1898' } : [{ displayDate: 'circa 1900', begin: '1895', end: '1905' }], type: 'image', format: ['Photographs'], creator: i % 4 ? 'Sample Photographer' : ['Sample Photographer', 'Assistant'], language: [{ name: 'English', iso639_3: 'eng' }], spatial: [{ name: 'Washington (D.C.)', country: 'United States' }], subject: i % 5 ? [{ name: 'Weasels' }, { name: 'Animals' }] : [{ name: 'Weasels' }] } });
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 401, json: { message: 'Unauthorized: Invalid or inactive API key' } };
    if (req.path !== '/v2/items') return { status: 404, json: { message: 'Not found' } };
    const size = Number(req.query.get('page_size') || 10); const page = Number(req.query.get('page') || 1);
    if (size > 500) return { status: 400, json: { message: 'page_size must be at most 500' } };
    let list = Array.from({ length: n }, (_, k) => doc(k + 1));
    if (req.query.get('provider.name')) list = list.filter((d) => d.provider.name === req.query.get('provider.name'));
    if (req.query.get('sourceResource.type')) list = list.filter((d) => d.sourceResource.type === req.query.get('sourceResource.type'));
    const start = (page - 1) * size;
    return { json: { count: list.length, start, limit: size, docs: list.slice(start, start + size), facets: [] } };
  };
  const advance = () => { n += 20; };
  return { handler, advance };
};

module.exports = { createDplaApi, ORIGIN, KEY };
