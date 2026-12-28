'use strict';
// Recorded World Bank answers for the tests, written by hand in the shape of
// the World Bank Indicators API v2 documentation (datahelpdesk.worldbank.org);
// NOT captured from the real service. Every figure in it is made up.
//
// Answers (format=json) are [meta, rows] with meta { page, pages, per_page,
// total }; a bad parameter is HTTP 200 with
// [{ message: [{ id, key, value }] }]. One 429 on the way.

const ORIGIN = 'https://api.worldbank.org';
const IND = { 'SP.POP.TOTL': 'Population, total', 'NY.GDP.MKTP.CD': 'GDP (current US$)' };

const createWorldBankApi = () => {
  let calls = 0;
  let extraYear = false;
  const countries = [];
  for (let k = 0; k < 1300; k += 1) countries.push({ id: `C${String(k).padStart(2, '0')}`, iso2Code: `Q${k}`, name: `Recordland ${k}`, region: { id: 'ECS', iso2code: 'Z7', value: 'Europe & Central Asia' }, adminregion: { id: '', iso2code: '', value: '' }, incomeLevel: { id: 'UMC', iso2code: 'XT', value: 'Upper middle income' }, lendingType: { id: 'IBD', iso2code: 'XF', value: 'IBRD' }, capitalCity: 'Capital', longitude: k % 3 ? '21.4' : '', latitude: '42.0' });
  const bad = (msg) => ({ json: [{ message: [{ id: '120', key: 'Invalid value', value: msg }] }] });
  const page = (rows, q) => { const per = Number(q.get('per_page') || 50); const p = Number(q.get('page') || 1); return { json: [{ page: p, pages: Math.max(1, Math.ceil(rows.length / per)), per_page: per, total: rows.length, lastupdated: '2025-12-16' }, rows.slice((p - 1) * per, p * per)] }; };
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    if (q.get('format') !== 'json') return { headers: { 'content-type': 'application/xml' }, text: '<wb:data/>' };
    let m = req.path.match(/^\/v2\/indicator\/([^/]+)$/);
    if (m) return IND[m[1]] ? page([{ id: m[1], name: IND[m[1]], unit: '', source: { id: '2', value: 'World Development Indicators' }, sourceNote: 'Made up.', sourceOrganization: 'Recorded statistics', topics: [{ id: '19', value: 'Climate Change' }] }], q) : bad('The indicator was not found. It may have been deleted or archived.');
    m = req.path.match(/^\/v2\/country\/([a-z0-9;]+)\/indicator\/([^/]+)$/);
    if (m) {
      if (!IND[m[2]]) return bad('The indicator was not found.');
      const [from, to] = (q.get('date') || '1960:2030').split(':').map(Number);
      const rows = [];
      for (const c of m[1].split(';')) for (let y = to; y >= from; y -= 1) if (y <= 2024 || (extraYear && y === 2025)) rows.push({ indicator: { id: m[2], value: IND[m[2]] }, country: { id: c.toUpperCase(), value: `Country ${c}` }, countryiso3code: `${c.toUpperCase()}X`, date: String(y), value: y === 2024 ? null : 1000 + y, unit: '', obs_status: '', decimal: 0 });
      return page(rows, q);
    }
    if (req.path === '/v2/country') return page(countries, q);
    if (req.path === '/v2/region') return page([{ id: '', code: 'AFE', iso2code: 'ZH', name: 'Africa Eastern and Southern' }, { id: '1', code: 'ECS', iso2code: 'Z7', name: 'Europe & Central Asia' }], q);
    if (req.path === '/v2/incomelevel') return page(['HIC', 'LIC', 'LMC', 'UMC'].map((id) => ({ id, iso2code: 'XD', value: `${id} income` })), q);
    if (req.path === '/v2/source') return page([{ id: '2', lastupdated: '2025-12-16', name: 'World Development Indicators', code: 'WDI', description: '', url: '', dataavailability: 'Y', metadataavailability: 'Y', concepts: '3' }], q);
    return bad('The provided parameter value is not valid');
  };
  const advance = () => { extraYear = true; };
  return { handler, advance };
};

module.exports = { createWorldBankApi, ORIGIN };
