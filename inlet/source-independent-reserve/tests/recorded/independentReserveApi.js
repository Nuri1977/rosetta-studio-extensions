'use strict';
// Recorded Independent Reserve API for the tests, written by hand in the
// shape of the documented public API (independentreserve.com/features/api:
// Public/GetValidPrimaryCurrencyCodes, GetValidSecondaryCurrencyCodes,
// GetFxRates, GetMarketSummary, GetRecentTrades and GetTradeHistorySummary);
// NOT captured from the real service. The prices in it are made up.

const ORIGIN = 'https://api.independentreserve.com';
const P = '/Public';
const hour = (h) => new Date(Date.UTC(2026, 11, 27, h)).toISOString().replace('.000Z', 'Z');

const createIndependentReserveApi = () => {
  const trades = [
    { PrimaryCurrencyAmount: 0.05, SecondaryCurrencyTradePrice: 152000.5, TradeTimestampUtc: '2026-12-27T09:10:11.3032208Z' },
    { PrimaryCurrencyAmount: 0.01, SecondaryCurrencyTradePrice: 151990, TradeTimestampUtc: '2026-12-27T09:05:00.1000000Z' },
  ];
  const hours = [0, 1].map((h) => ({ StartTimestampUtc: hour(h), EndTimestampUtc: hour(h + 1), PrimaryCurrencyVolume: 2.5, SecondaryCurrencyVolume: 380000, OpeningSecondaryCurrencyPrice: 151900, ClosingSecondaryCurrencyPrice: 152000, HighestSecondaryCurrencyPrice: 152100, LowestSecondaryCurrencyPrice: 151800, AverageSecondaryCurrencyPrice: 151950, NumberOfTrades: 40 + h }));
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/GetValidPrimaryCurrencyCodes') return { json: ['Xbt', 'Eth', 'Sol'] };
    if (op === '/GetValidSecondaryCurrencyCodes') return { json: ['Aud', 'Usd', 'Nzd', 'Sgd'] };
    if (op === '/GetFxRates') return { json: [{ CurrencyCodeA: 'Aud', CurrencyCodeB: 'Usd', Rate: 0.66 }, { CurrencyCodeA: 'Usd', CurrencyCodeB: 'Aud', Rate: 1.515 }] };
    const p = (req.query.get('primaryCurrencyCode') || '').toLowerCase();
    const s = (req.query.get('secondaryCurrencyCode') || '').toLowerCase();
    if (p !== 'xbt' || s !== 'aud') return { status: 400, json: { Message: 'Invalid currency code' } };
    const base = { PrimaryCurrencyCode: 'Xbt', SecondaryCurrencyCode: 'Aud', CreatedTimestampUtc: '2026-12-27T09:15:00.0000000Z' };
    if (op === '/GetMarketSummary') return { json: { ...base, DayHighestPrice: 153000, DayLowestPrice: 150000, DayAvgPrice: 151500, DayVolumeXbt: 120.5, DayVolumeXbtInSecondaryCurrrency: 18250000, CurrentLowestOfferPrice: 152010, CurrentHighestBidPrice: 151995, LastPrice: 152000.5 } };
    if (op === '/GetRecentTrades') return { json: { ...base, Trades: trades.slice(0, Number(req.query.get('numberOfRecentTradesToRetrieve') || 10)) } };
    if (op === '/GetTradeHistorySummary') return { json: { ...base, NumberOfHoursInThePastToRetrieve: Number(req.query.get('numberOfHoursInThePastToRetrieve')), HistorySummaryItems: hours } };
    return { status: 404, json: { Message: 'Not found' } };
  };
  return { handler, advance: () => { trades.unshift({ PrimaryCurrencyAmount: 0.2, SecondaryCurrencyTradePrice: 152100, TradeTimestampUtc: '2026-12-27T09:20:00.0000000Z' }); hours.push({ ...hours[1], StartTimestampUtc: hour(2), EndTimestampUtc: hour(3), NumberOfTrades: 50 }); } };
};

module.exports = { createIndependentReserveApi, ORIGIN };
