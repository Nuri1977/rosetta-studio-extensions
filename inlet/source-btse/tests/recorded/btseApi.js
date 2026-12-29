'use strict';
// Recorded BTSE API for the tests, written by hand in the shape of the
// documented public spot API v3.2 (btsecom.github.io/docs/spotV3_2: time,
// market_summary, and trades?symbol=&count=&startTime= in milliseconds); NOT
// captured from the real service. The prices are made up.

const ORIGIN = 'https://api.btse.com';
const P = '/spot/api/v3.2';
const market = (symbol, base, quote, last) => ({ symbol, last, lowestAsk: last + 1, highestBid: last - 1, percentageChange: 1.2, volume: 1200000, high24Hr: last * 1.01, low24Hr: last * 0.98, base, quote, active: true, size: 120.5, minValidPrice: 0.5, minPriceIncrement: 0.5, minOrderSize: 0.00002, maxOrderSize: 2000, minSizeIncrement: 0.00001, openInterest: 0, openInterestUSD: 0, contractStart: 0, contractEnd: 0, timeBasedContract: false, openTime: 0, closeTime: 0, startMatching: 0, inactiveTime: 0, fundingRate: 0, contractSize: 0, maxPosition: 0, minRiskLimit: 0, maxRiskLimit: 0, availableSettlement: null, futures: false });

const createBtseApi = () => {
  const trades = [
    { price: 95010.5, size: 0.0025, side: 'BUY', symbol: 'BTC-USD', serialId: 220000002, timestamp: 1766829660000 },
    { price: 95000.0, size: 0.001, side: 'SELL', symbol: 'BTC-USD', serialId: 220000001, timestamp: 1766829600000 },
  ];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/time') return { json: { iso: '2026-12-27T10:01:40.000Z', epoch: 1766829700 } };
    if (op === '/market_summary') return { json: [market('BTC-USD', 'BTC', 'USD', 95010.5), market('ETH-USD', 'ETH', 'USD', 3400.5)] };
    if (op === '/trades') {
      if (req.query.get('symbol') !== 'BTC-USD') return { status: 400, json: { errorCode: 51022, message: 'Market not found', status: 400 } };
      const from = Number(req.query.get('startTime') || 0);
      return { json: trades.filter((t) => t.timestamp >= from) };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { trades.unshift({ price: 95020.0, size: 0.0005, side: 'BUY', symbol: 'BTC-USD', serialId: 220000003, timestamp: 1766829720000 }); } };
};

module.exports = { createBtseApi, ORIGIN };
