'use strict';
// Recorded Europeana Search API for the tests, written by hand in the shape of
// its documentation (pro.europeana.eu, Search API); NOT captured from the real
// API. Every value in it is made up.
//
// wskey goes in the query on api.europeana.eu/record/v2/search.json. It takes
// query, qf (a filter in Solr syntax, such as timestamp_update:[... TO *]),
// sort, profile and rows, and pages with cursor (* first, then nextCursor,
// which is missing on the last page). It answers { success, itemsCount,
// totalResults, nextCursor, items } where most fields are lists; profile=facets
// with facet adds facets: [{ name, fields: [{ label, count }] }]. A bad key
// answers 401 { success: false, error }.

const ORIGIN = 'https://api.europeana.eu';
const KEY = 'eurokey0123';

const createEuropeanaApi = () => {
  let calls = 0;
  const items = [
    { id: '/2021672/resource_1', type: 'IMAGE', update: '2026-03-01T10:00:00.000Z' },
    { id: '/2021672/resource_2', type: 'IMAGE', update: '2026-06-15T08:30:00.000Z' },
    { id: '/9200579/text_3', type: 'TEXT', update: '2026-07-01T00:00:00.000Z' },
    { id: '/2021672/resource_4', type: 'IMAGE', update: '2026-09-09T12:00:00.000Z' },
  ];
  const item = (i, k) => ({ id: i.id, guid: `https://www.europeana.eu/item${i.id}`, title: [`Made-up work ${k + 1}`, 'Other title'], dcCreator: k === 1 ? undefined : ['Jane Doe'], dataProvider: ['Made-up Museum'], provider: ['Made-up Aggregator'], country: ['Netherlands'], language: ['nl'], type: i.type, year: ['1665'], rights: ['http://creativecommons.org/publicdomain/mark/1.0/'], edmPreview: [`https://api.europeana.eu/thumbnail/v2/url.json?uri=x${k}`], edmIsShownAt: [`https://museum.example/${k}`], europeanaCompleteness: 7, timestamp_created: '2020-01-01T00:00:00.000Z', timestamp_update: i.update, score: 1.2 });
  const handler = (req) => {
    const q = req.query;
    if (q.get('wskey') !== KEY) return { status: 401, json: { apikey: q.get('wskey'), success: false, error: 'Invalid API key' } };
    if (req.path !== '/record/v2/search.json') return { status: 404, json: { success: false, error: 'Not found' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { success: false, error: 'Too many requests' } };
    const m = /^timestamp_update:\[(\S+) TO \*\]( AND TYPE:(\w+))?$/.exec(q.get('qf') || '');
    if (q.get('profile') === 'facets') {
      const rows = items.filter((i) => !q.get('qf') || i.type === q.get('qf').replace('TYPE:', ''));
      return { json: { success: true, itemsCount: 0, totalResults: rows.length, facets: [{ name: 'DATA_PROVIDER', fields: [{ label: 'Made-up Museum', count: rows.length }] }, { name: 'TYPE', fields: [{ label: 'IMAGE', count: rows.length }] }, { name: 'COUNTRY', fields: [{ label: 'Netherlands', count: rows.length }] }] } };
    }
    if (q.get('rows') === '0') return { json: { success: true, itemsCount: 0, totalResults: items.length } };
    if (!m || q.get('sort') !== 'timestamp_update asc' || !q.get('cursor')) return { status: 400, json: { success: false, error: 'Invalid query parameter value' } };
    const rows = items.filter((i) => i.update >= new Date(m[1]).toISOString() && (!m[3] || i.type === m[3])).map((i) => item(i, items.indexOf(i)));
    const from = q.get('cursor') === '*' ? 0 : Number(Buffer.from(q.get('cursor'), 'base64').toString());
    const out = { apikey: KEY, success: true, requestNumber: 999, itemsCount: Math.min(2, rows.length - from), totalResults: rows.length, items: rows.slice(from, from + 2) };
    if (from + 2 < rows.length) out.nextCursor = Buffer.from(String(from + 2)).toString('base64');
    return { json: out };
  };
  return { handler, advance: () => { items.push({ id: '/2021672/resource_5', type: 'IMAGE', update: '2026-12-01T00:00:00.000Z' }); } };
};

module.exports = { createEuropeanaApi, ORIGIN, KEY };
