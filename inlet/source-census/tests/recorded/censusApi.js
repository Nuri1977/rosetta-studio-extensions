'use strict';
// Recorded Census Data API answers for the tests, written by hand in the
// shape of the Census Data API documentation (census.gov/data/developers);
// NOT captured from the real service. Every figure in it is made up.
//
// /data/{year}/{dataset}?get=NAME,vars&for=&in= answers a list of lists
// with the column names first and the geography parts last;
// /data/{year}/{dataset}/variables/{name}.json is one variable;
// /data/{year}.json is { dataset: [...] }. An unknown variable is a 400 with
// a text answer ("error: unknown variable ...").

const ORIGIN = 'https://api.census.gov';
const VARS = { B01001_001E: 'Estimate!!Total:', B19013_001E: 'Estimate!!Median household income in the past 12 months' };
const STATES = { '06': 'California', 48: 'Texas', 36: 'New York' };
const COUNTIES = { '06': { '037': 'Los Angeles County', '073': 'San Diego County' } };

const createCensusApi = () => {
  const handler = (req) => {
    if (req.query.get('key') !== null && req.query.get('key') !== 'good') return { status: 400, text: 'error: invalid key' };
    let m = /^\/data\/(\d{4})\.json$/.exec(req.path);
    if (m) return { json: { '@context': 'https://project-open-data.cio.gov/v1.1/schema/catalog.jsonld', dataset: [
      { c_vintage: Number(m[1]), c_dataset: ['acs', 'acs5'], c_isAggregate: true, c_isAvailable: true, title: `${m[1]} American Community Survey: 5-Year Estimates`, description: 'Five years of survey data', identifier: `https://api.census.gov/data/id/ACSDT5Y${m[1]}`, modified: `${Number(m[1]) + 1}-12-01 00:00:00.0`, distribution: [{ accessURL: `http://api.census.gov/data/${m[1]}/acs/acs5`, format: 'API' }] },
      { c_vintage: Number(m[1]), c_dataset: ['acs', 'acs1'], c_isAggregate: true, c_isAvailable: true, title: `${m[1]} American Community Survey: 1-Year Estimates`, description: 'One year', identifier: `https://api.census.gov/data/id/ACSDT1Y${m[1]}`, modified: `${Number(m[1]) + 1}-09-01 00:00:00.0`, distribution: [{ accessURL: `http://api.census.gov/data/${m[1]}/acs/acs1`, format: 'API' }] },
    ] } };
    m = /^\/data\/(\d{4})\/acs\/acs5\/variables\/([A-Z0-9_]+)\.json$/.exec(req.path);
    if (m) return VARS[m[2]] ? { json: { name: m[2], label: VARS[m[2]], concept: m[2].startsWith('B01') ? 'Sex by Age' : 'Median Household Income', predicateType: 'int', group: m[2].slice(0, 6), limit: 0, attributes: `${m[2].slice(0, -1)}EA,${m[2].slice(0, -1)}M` } } : { status: 404, text: 'error: unknown variable' };
    m = /^\/data\/(\d{4})\/acs\/acs5$/.exec(req.path);
    if (!m) return { status: 404, text: 'Not found' };
    const get = String(req.query.get('get') || '').split(',');
    const bad = get.find((g) => g !== 'NAME' && !VARS[g]);
    if (bad) return { status: 400, text: `error: error: unknown variable '${bad}'` };
    const year = Number(m[1]); const f = req.query.get('for'); const within = req.query.get('in');
    const val = (g, k) => (g === 'B19013_001E' && k === '36' ? '-666666666' : String((g === 'NAME' ? 0 : 1000) + k.length + year - 2000));
    if (f === 'state:*') return { json: [[...get, 'state'], ...Object.entries(STATES).map(([k, n]) => [...get.map((g) => (g === 'NAME' ? n : val(g, k))), k])] };
    if (f === 'county:*' && within === 'state:06') return { json: [[...get, 'state', 'county'], ...Object.entries(COUNTIES['06']).map(([k, n]) => [...get.map((g) => (g === 'NAME' ? `${n}, California` : val(g, k))), '06', k])] };
    return { status: 400, text: 'error: unknown/unsupported geography hierarchy' };
  };
  return { handler, advance: () => {} };
};

module.exports = { createCensusApi, ORIGIN };
