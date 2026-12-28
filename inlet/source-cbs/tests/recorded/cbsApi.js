'use strict';
// Recorded CBS StatLine answers for the tests, written by hand in the shape
// of the CBS OData v3 API documentation (opendata.cbs.nl, "Handleiding CBS
// Open Data Services"); NOT captured from the real service. Every figure in
// it is made up.
//
// /ODataCatalog/Tables lists the tables, with $filter on Language;
// /ODataApi/odata/{table}/TableInfos, /DataProperties and /TypedDataSet
// answer { "odata.metadata", value: [...] }, and a long data set gives at
// most 10,000 rows with an "odata.nextLink" to the rest ($skip). An unknown
// table is a 404 with an "odata.error".

const ORIGIN = 'https://opendata.cbs.nl';

const createCbsApi = () => {
  let months = 36;
  const TABLES = {
    '83625NED': { title: 'Bestaande koopwoningen; verkoopprijzen prijsindex', lang: 'nl', regions: 300 },
    '82235ENG': { title: 'Land use; by municipality', lang: 'en', regions: 10 },
  };
  const page = (list, req) => {
    const skip = Number(req.query.get('$skip') || 0);
    const value = list.slice(skip, skip + 10000);
    const out = { 'odata.metadata': `${ORIGIN}/ODataApi/odata/x/$metadata`, value };
    if (skip + 10000 < list.length) out['odata.nextLink'] = `${ORIGIN}${req.path}?$format=json&$skip=${skip + 10000}`;
    return { json: out };
  };
  const notFound = { status: 404, json: { 'odata.error': { code: '', message: { lang: 'en-US', value: 'Resource not found for the segment \'NOPE\'.' } } } };
  const handler = (req) => {
    if (req.query.get('$format') !== 'json') return { status: 415, json: { 'odata.error': { message: { value: 'Use $format=json' } } } };
    if (req.path === '/ODataCatalog/Tables') {
      const all = Object.entries(TABLES).concat([['37296eng', { title: 'Population; key figures', lang: 'en' }]]).map(([id, t], i) => ({ ID: i, Identifier: id, Title: t.title, ShortTitle: t.title.slice(0, 20), ShortDescription: 'Short', Summary: 'Summary', Modified: '2026-12-01T02:00:00', MetaDataModified: '2026-12-01T02:00:00', ReasonDelivery: 'Actualisering', ExplanatoryText: '', OutputStatus: 'Regulier', Source: 'CBS.', Language: t.lang, Catalog: 'CBS', Frequency: 'Perjaar', Period: '1995-2026', ApiUrl: `${ORIGIN}/ODataApi/odata/${id}`, RecordCount: 1000 + i, ColumnCount: 8 }));
      const f = req.query.get('$filter');
      const lang = f && (f.match(/^Language eq '(\w+)'$/) || [])[1];
      return { json: { 'odata.metadata': `${ORIGIN}/ODataCatalog/$metadata#Tables`, value: lang ? all.filter((t) => t.Language === lang) : all } };
    }
    const m = req.path.match(/^\/ODataApi\/odata\/([^/]+)\/(TableInfos|DataProperties|TypedDataSet)$/);
    if (!m || !TABLES[m[1]]) return notFound;
    const t = TABLES[m[1]];
    if (m[2] === 'TableInfos') return { json: { value: [{ ID: 0, Title: t.title, Identifier: m[1], Language: t.lang, Modified: '2026-12-01T02:00:00' }] } };
    if (m[2] === 'DataProperties') return { json: { value: [
      { 'odata.type': 'Cbs.OData.Dimension', ID: 0, Position: 0, ParentID: null, Type: 'Dimension', Key: 'RegioS', Title: 'Regio\'s', Description: 'Regions' },
      { 'odata.type': 'Cbs.OData.TimeDimension', ID: 1, Position: 1, ParentID: null, Type: 'TimeDimension', Key: 'Perioden', Title: 'Perioden', Description: '' },
      { 'odata.type': 'Cbs.OData.Topic', ID: 2, Position: 2, ParentID: null, Type: 'Double', Key: 'PrijsindexVerkoopprijzen_1', Title: 'Prijsindex', Description: '2015=100', Datatype: 'Double', Unit: '2015=100', Decimals: 1, Default: 'Impossible' },
    ] } };
    const rows = [];
    for (let r = 0; r < t.regions; r += 1) for (let p = 0; p < months; p += 1) rows.push({ ID: rows.length, RegioS: `GM${String(r).padStart(4, '0')}`, Perioden: `${2024 + Math.floor(p / 12)}MM${String((p % 12) + 1).padStart(2, '0')}`, PrijsindexVerkoopprijzen_1: r === 0 && p === 0 ? null : 100 + p / 10 });
    return page(rows, req);
  };
  const advance = () => { months += 1; };
  return { handler, advance };
};

module.exports = { createCbsApi, ORIGIN };
