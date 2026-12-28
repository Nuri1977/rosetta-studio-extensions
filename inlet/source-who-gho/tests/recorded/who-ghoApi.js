'use strict';
// Recorded Global Health Observatory answers for the tests, written by hand
// in the shape of the GHO OData API documentation
// (www.who.int/data/gho/info/gho-odata-api); NOT captured from the real
// service. Every figure in it is made up.
//
// Answers are OData: { '@odata.context', value: [...], '@odata.nextLink' }
// (the next link only when more pages follow; 100 records a page here). An
// unknown indicator is a 404, and a bad $filter a 400 { error: { code,
// message } }.

const ORIGIN = 'https://ghoapi.azureedge.net';
const COUNTRIES = [['MKD', 'North Macedonia', 'EUR', 'Europe'], ['ALB', 'Albania', 'EUR', 'Europe'], ['SRB', 'Serbia', 'EUR', 'Europe'], ['KEN', 'Kenya', 'AFR', 'Africa']];
const INDICATORS = { WHOSIS_000001: 'Life expectancy at birth (years)', NCD_BMI_30A: 'Prevalence of obesity among adults' };

const createWhoGhoApi = () => {
  let lastYear = 2021;
  const rows = (code) => {
    const out = [];
    let id = code === 'WHOSIS_000001' ? 1000 : 5000;
    for (const [c, , pc, pt] of COUNTRIES) for (let y = 2000; y <= lastYear; y += 1) for (const sex of ['SEX_MLE', 'SEX_FMLE', 'SEX_BTSX']) {
      id += 1;
      const v = 70 + (y - 2000) / 10 + (sex === 'SEX_FMLE' ? 4 : 0);
      out.push({ Id: id, IndicatorCode: code, SpatialDimType: 'COUNTRY', SpatialDim: c, ParentLocationCode: pc, ParentLocation: pt, TimeDimType: 'YEAR', TimeDim: y, Dim1Type: 'SEX', Dim1: sex, Dim2Type: null, Dim2: null, Dim3Type: null, Dim3: null, DataSourceDimType: null, DataSourceDim: null, Value: v.toFixed(1), NumericValue: Number(v.toFixed(1)), Low: null, High: null, Comments: null, Date: '2024-08-01T12:00:00.000+02:00', TimeDimensionValue: String(y), TimeDimensionBegin: `${y}-01-01T00:00:00+01:00`, TimeDimensionEnd: `${y}-12-31T00:00:00+01:00` });
    }
    return out;
  };
  const filter = (list, f) => {
    if (!f) return list;
    const codes = [...f.matchAll(/SpatialDim eq '([A-Z]{3})'/g)].map((m) => m[1]);
    const year = f.match(/TimeDim ge (\d+)/);
    if (!codes.length && !year) return null;
    return list.filter((r) => (!codes.length || codes.includes(r.SpatialDim)) && (!year || r.TimeDim >= Number(year[1])));
  };
  const page = (req, list, ctx) => {
    const skip = Number(req.query.get('$skip') || 0); const top = req.query.get('$top') ? Number(req.query.get('$top')) : 100;
    const more = !req.query.get('$top') && skip + 100 < list.length;
    const params = new URLSearchParams([...req.query].filter(([k]) => k !== '$skip')); params.set('$skip', String(skip + 100));
    return { json: { '@odata.context': `${ORIGIN}/api/$metadata#${ctx}`, value: list.slice(skip, skip + Math.min(top, 100)), ...(more ? { '@odata.nextLink': `${ORIGIN}${req.path}?${params}` } : {}) } };
  };
  const handler = (req) => {
    if (req.path === '/api/Indicator') return page(req, Object.entries(INDICATORS).map(([IndicatorCode, IndicatorName]) => ({ IndicatorCode, IndicatorName, Language: 'EN' })), 'Indicator');
    if (req.path === '/api/DIMENSION/COUNTRY/DimensionValues') return page(req, COUNTRIES.map(([Code, Title, ParentCode, ParentTitle]) => ({ Code, Title, ParentDimension: 'REGION', Dimension: 'COUNTRY', ParentCode, ParentTitle })), 'DimensionValues');
    const m = req.path.match(/^\/api\/([A-Za-z0-9_]+)$/);
    if (m && INDICATORS[m[1]]) {
      const list = filter(rows(m[1]), req.query.get('$filter'));
      if (!list) return { status: 400, json: { error: { code: '', message: 'The query specified in the URI is not valid.' } } };
      return page(req, list, m[1]);
    }
    return { status: 404, json: { error: { code: '', message: 'No HTTP resource was found that matches the request URI.' } } };
  };
  const advance = () => { lastYear += 1; };
  return { handler, advance };
};

module.exports = { createWhoGhoApi, ORIGIN };
