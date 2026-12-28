'use strict';
// Recorded Elexon Insights answers for the tests, written by hand in the
// shape of the Elexon Insights Solution (BMRS) API documentation
// (developer.data.elexon.co.uk); NOT captured from the real service. Every
// figure in it is made up.
//
// Answers are { data: [...] } with format=json. /datasets/FUELHH and
// /demand/outturn take settlementDateFrom and settlementDateTo (days);
// /balancing/settlement/system-prices/{settlementDate} is one day. A
// settlement day has 48 half hours (period 1 starts at 23:00 UTC the day
// before in winter; here, for simplicity, at 00:00 UTC). No auth; a bad
// date is a 400 { type, title, status, errors }.

const ORIGIN = 'https://data.elexon.co.uk';
const DAY = 86400000;
const FUELS = ['CCGT', 'WIND', 'NUCLEAR', 'BIOMASS', 'INTFR'];

const createElexonApi = (today) => {
  let last = today - 2 * DAY; // last settlement day with data
  const days = (from, to) => { const out = []; for (let d = Date.parse(`${from}T00:00:00Z`); d <= Math.min(Date.parse(`${to}T00:00:00Z`), last); d += DAY) out.push(d); return out; };
  const halves = (d) => Array.from({ length: 48 }, (_, p) => ({ settlementDate: new Date(d).toISOString().slice(0, 10), settlementPeriod: p + 1, startTime: new Date(d + p * 1800000).toISOString().replace('.000Z', 'Z') }));
  const bad = () => ({ status: 400, json: { type: 'https://tools.ietf.org/html/rfc7231#section-6.5.1', title: 'One or more validation errors occurred.', status: 400, errors: { settlementDateFrom: ['The value is not valid.'] } } });
  const handler = (req) => {
    if (req.query.get('format') !== 'json') return { status: 400, json: { title: 'test expects format=json' } };
    const sp = /^\/bmrs\/api\/v1\/balancing\/settlement\/system-prices\/(\d{4}-\d{2}-\d{2})$/.exec(req.path);
    if (sp) return { json: { data: days(sp[1], sp[1]).flatMap((d) => halves(d).map((h) => ({ ...h, createdDateTime: h.startTime, systemSellPrice: 80 + h.settlementPeriod, systemBuyPrice: 80 + h.settlementPeriod, bsadDefaulted: false, priceDerivationCode: 'N', reserveScarcityPrice: 0, netImbalanceVolume: -120.5, sellPriceAdjustment: 0, buyPriceAdjustment: 0, replacementPrice: null, replacementPriceReferenceVolume: null, totalAcceptedOfferVolume: 900.2, totalAcceptedBidVolume: -1020.7 }))) } };
    const from = req.query.get('settlementDateFrom'); const to = req.query.get('settlementDateTo');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return bad();
    if (req.path === '/bmrs/api/v1/datasets/FUELHH') return { json: { data: days(from, to).flatMap((d) => halves(d).flatMap((h) => FUELS.map((f, i) => ({ dataset: 'FUELHH', publishTime: h.startTime, ...h, fuelType: f, generation: 1000 * (i + 1) + h.settlementPeriod })))) } };
    if (req.path === '/bmrs/api/v1/demand/outturn') return { json: { data: days(from, to).flatMap((d) => halves(d).map((h) => ({ publishTime: h.startTime, ...h, initialDemandOutturn: 25000 + h.settlementPeriod, initialTransmissionSystemDemandOutturn: 26000 + h.settlementPeriod }))) } };
    return { status: 404, json: { title: 'Not Found', status: 404 } };
  };
  const advance = () => { last += DAY; };
  return { handler, advance };
};

module.exports = { createElexonApi, ORIGIN };
