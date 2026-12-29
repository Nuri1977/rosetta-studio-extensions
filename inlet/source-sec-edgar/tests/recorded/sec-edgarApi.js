'use strict';
// Recorded SEC EDGAR answers for the tests, written by hand in the shape of
// the EDGAR APIs documentation (sec.gov/search-filings/edgar-application-
// programming-interfaces: data.sec.gov submissions and XBRL company facts,
// and the company_tickers.json file); NOT captured from the real service.
// Every company, CIK and number in it is made up.
//
// A request without a User-Agent is refused with a 403. One 429 on the way.

const DATA = 'https://data.sec.gov';
const WWW = 'https://www.sec.gov';
const CIK_A = '0001234567';
const CIK_B = '0007654321';

const createSecApi = () => {
  let calls = 0;
  const filings = { [CIK_A]: 30, [CIK_B]: 12 };
  const company = (cik, name) => {
    const n = filings[cik];
    const col = (f) => Array.from({ length: n }, (_, i) => f(i));
    return { cik: String(Number(cik)), entityType: 'operating', sic: '7372', sicDescription: 'Services-Prepackaged Software', name, tickers: [name.slice(0, 4).toUpperCase()], exchanges: ['Nasdaq'], category: 'Large accelerated filer', fiscalYearEnd: '0930', stateOfIncorporation: 'DE', website: '', formerNames: [], addresses: { business: { city: 'SAMPLE CITY' } },
      filings: { recent: { accessionNumber: col((i) => `${cik}-26-${String(n - i).padStart(6, '0')}`), filingDate: col((i) => `2026-${String(12 - (i % 12)).padStart(2, '0')}-0${(i % 9) + 1}`), reportDate: col((i) => (i % 3 ? '' : '2026-09-30')), acceptanceDateTime: col(() => '2026-11-01T16:30:12.000Z'), act: col(() => '34'), form: col((i) => (i % 3 ? '4' : '10-Q')), fileNumber: col(() => '001-00001'), filmNumber: col(() => '261234'), items: col(() => ''), size: col((i) => 1000 + i), isXBRL: col((i) => (i % 3 ? 0 : 1)), isInlineXBRL: col((i) => (i % 3 ? 0 : 1)), primaryDocument: col((i) => `doc${i}.htm`), primaryDocDescription: col((i) => (i % 3 ? '' : '10-Q')) }, files: [] } };
  };
  const names = { [CIK_A]: 'Sample Software Inc', [CIK_B]: 'Test Widgets Corp' };
  const facts = (cik) => {
    const vals = (k, unit) => Array.from({ length: k }, (_, i) => ({ start: unit === 'shares' ? undefined : `20${18 + i}-10-01`, end: `20${19 + i}-09-30`, val: 1000000 * (i + 1), accn: `${cik}-2${i}-000001`, fy: 2019 + i, fp: 'FY', form: '10-K', filed: `20${19 + i}-11-01`, frame: `CY20${19 + i}` }));
    const big = cik === CIK_A;
    return { cik: Number(cik), entityName: names[cik], facts: { dei: { EntityCommonStockSharesOutstanding: { label: 'Entity Common Stock, Shares Outstanding', units: { shares: vals(big ? 4 : 2, 'shares') } } }, 'us-gaap': { Revenues: { label: 'Revenues', units: { USD: vals(big ? 8 : 4, 'USD') } }, Assets: { label: 'Assets', units: { USD: vals(big ? 8 : 4, 'USD') } } } } };
  };
  const handler = (req) => {
    calls += 1;
    if (!/@/.test(req.headers['user-agent'] || '')) return { status: 403, text: 'Your Request Originates from an Undeclared Automated Tool' };
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Request Rate Threshold Exceeded' };
    let m = req.path.match(/^\/submissions\/CIK(\d{10})\.json$/);
    if (m) return names[m[1]] ? { json: company(m[1], names[m[1]]) } : { status: 404, text: 'Not Found' };
    m = req.path.match(/^\/api\/xbrl\/companyfacts\/CIK(\d{10})\.json$/);
    if (m) return names[m[1]] ? { json: facts(m[1]) } : { status: 404, text: 'Not Found' };
    if (req.path === '/files/company_tickers.json') return { json: { 0: { cik_str: 1234567, ticker: 'SAMP', title: 'Sample Software Inc' }, 1: { cik_str: 7654321, ticker: 'TWID', title: 'Test Widgets Corp' }, 2: { cik_str: 7654321, ticker: 'TWID-P', title: 'Test Widgets Corp' }, 3: { cik_str: 1111111, ticker: 'OTHR', title: 'Other Co' }, 4: { cik_str: 2222222, ticker: 'MORE', title: 'More Co' } } };
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { filings[CIK_A] += 1; } };
};

module.exports = { createSecApi, DATA, WWW };
