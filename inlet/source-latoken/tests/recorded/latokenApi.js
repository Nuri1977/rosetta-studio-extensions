'use strict';
// Recorded LATOKEN public API for the tests, written by hand in the shape of
// the documented API (api.latoken.com/doc/v2: /v2/currency, /v2/pair, /v2/ticker
// and /v2/trade/history/:base/:quote, the latest trades, times in
// milliseconds); NOT captured from the real service. The prices are made up.

const ORIGIN = 'https://api.latoken.com';
const T0 = Date.UTC(2026, 11, 20, 10);
const BTC = '92151d82-df98-4d88-9a4d-284fa9eca49f'; const ETH = '620f2019-33c0-423b-8a9d-cde4d7f8ef7f'; const USDT = '0c3a106d-bde3-4c13-a26e-3fd2394529e5';

const createLatokenApi = () => {
  let n = 0;
  const trades = { 'BTC/USDT': [], 'ETH/USDT': [] };
  const add = (p, ts, price) => { n += 1; trades[p].unshift({ id: `trade-${n}`, isMakerBuyer: n % 2 === 0, direction: n % 2 ? 'TRADE_DIRECTION_BUY' : 'TRADE_DIRECTION_SELL', baseCurrency: p.startsWith('BTC') ? BTC : ETH, quoteCurrency: USDT, price: String(price), quantity: '0.01', cost: String(price / 100), timestamp: ts }); };
  for (let i = 0; i < 3; i += 1) add('BTC/USDT', T0 + i * 60000, 95000 + i);
  add('ETH/USDT', T0 + 3600000, 3400);
  const cur = (id, tag, name, dec) => ({ id, status: 'CURRENCY_STATUS_ACTIVE', type: 'CURRENCY_TYPE_CRYPTO', name, tag, description: '', logo: '', decimals: dec, created: 1571333563712, tier: 1, assetClass: 'ASSET_CLASS_UNKNOWN', minTransferAmount: 0 });
  const handler = (req) => {
    if (req.path === '/v2/currency') return { json: [cur(BTC, 'BTC', 'Bitcoin', 8), cur(ETH, 'ETH', 'Ethereum', 8), cur(USDT, 'USDT', 'Tether USD', 6)] };
    if (req.path === '/v2/pair') return { json: [{ id: 'pair-1', status: 'PAIR_STATUS_ACTIVE', baseCurrency: BTC, quoteCurrency: USDT, priceTick: '0.01', priceDecimals: 2, quantityTick: '0.00001', quantityDecimals: 5, costDisplayDecimals: 2, created: 1571333313871, minOrderQuantity: '0', maxOrderCostUsd: '999999999999999999', minOrderCostUsd: '0', externalSymbol: '' }] };
    if (req.path === '/v2/ticker') return { json: [{ symbol: 'BTC/USDT', baseCurrency: BTC, quoteCurrency: USDT, volume24h: '1500000.5', volume7d: '9000000', change24h: '0.7', change7d: '2.1', amount24h: '15.8', amount7d: '95', lastPrice: '95002', lastQuantity: '0.01', bestBid: '95001', bestBidQuantity: '0.2', bestAsk: '95010', bestAskQuantity: '0.3', updateTimestamp: T0 + 7200000 }] };
    const m = req.path.match(/^\/v2\/trade\/history\/([A-Z0-9]+)\/([A-Z0-9]+)$/);
    if (m) { const t = trades[`${m[1]}/${m[2]}`]; return t ? { json: t.slice(0, Number(req.query.get('limit') || 100)) } : { status: 400, json: { result: false, message: 'Pair not found', error: 'NOT_FOUND', status: 'FAILURE' } }; }
    return { status: 404, json: { message: 'Not found', error: 'NOT_FOUND' } };
  };
  return { handler, advance: () => { add('BTC/USDT', T0 + 86400000, 95500); } };
};

module.exports = { createLatokenApi, ORIGIN };
