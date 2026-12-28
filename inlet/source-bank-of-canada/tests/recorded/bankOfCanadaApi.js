'use strict';
// Recorded Bank of Canada Valet API for the tests, written by hand in the
// shape of the documented API (bankofcanada.ca/valet/docs: lists/series,
// lists/groups and observations/{series}/json with start_date); NOT captured
// from the real service. The values in it are made up.

const ORIGIN = 'https://www.bankofcanada.ca';
const P = '/valet';

const createBankOfCanadaApi = () => {
  const data = { FXUSDCAD: { label: 'USD/CAD', obs: [['2026-12-21', '1.3821'], ['2026-12-22', '1.3790']] }, FXEURCAD: { label: 'EUR/CAD', obs: [['2026-12-21', '1.4510'], ['2026-12-22', '1.4532']] } };
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/lists/series/json') return { json: { terms: { url: 'https://www.bankofcanada.ca/terms/' }, series: { FXUSDCAD: { label: 'USD/CAD', description: 'US dollar to Canadian dollar daily exchange rate', link: 'https://www.bankofcanada.ca/valet/series/FXUSDCAD' }, FXEURCAD: { label: 'EUR/CAD', description: 'European euro to Canadian dollar daily exchange rate', link: 'https://www.bankofcanada.ca/valet/series/FXEURCAD' }, V39079: { label: 'Target for the overnight rate', description: 'Target for the overnight rate', link: 'https://www.bankofcanada.ca/valet/series/V39079' } } } };
    if (op === '/lists/groups/json') return { json: { terms: { url: 'https://www.bankofcanada.ca/terms/' }, groups: { FX_RATES_DAILY: { label: 'Daily exchange rates', description: 'Daily average exchange rates', link: 'https://www.bankofcanada.ca/valet/groups/FX_RATES_DAILY' } } } };
    const m = op.match(/^\/observations\/([A-Z0-9_]+)\/json$/);
    if (m) {
      const s = data[m[1]];
      if (!s) return { status: 404, json: { message: `Series ${m[1]} not found.`, docs: 'https://www.bankofcanada.ca/valet/docs' } };
      const from = req.query.get('start_date') || '';
      if (from && !/^\d{4}-\d\d-\d\d$/.test(from)) return { status: 400, json: { message: 'Bad start_date' } };
      return { json: { terms: {}, seriesDetail: { [m[1]]: { label: s.label, description: s.label, dimension: { key: 'd', name: 'date' } } }, observations: s.obs.filter(([d]) => d >= from).map(([d, v]) => ({ d, [m[1]]: { v } })) } };
    }
    return { status: 404, json: { message: 'Not Found' } };
  };
  return { handler, advance: () => { data.FXUSDCAD.obs.push(['2026-12-23', '1.3755']); data.FXEURCAD.obs.push(['2026-12-23', '1.4498']); } };
};

module.exports = { createBankOfCanadaApi, ORIGIN };
