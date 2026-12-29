'use strict';
// Recorded Coinlore API for the tests, written by hand in the shape of the
// documented API (coinlore.com/cryptocurrency-data-api: /api/tickers/ with
// start and limit, /api/global/, /api/exchanges/ (an object keyed by id) and
// /api/coin/markets/?id=); NOT captured from the real service. The figures are
// made up.

const ORIGIN = 'https://api.coinlore.net';

const createCoinloreApi = () => {
  const coins = [];
  for (let i = 1; i <= 150; i += 1) coins.push({ id: String(i === 1 ? 90 : 1000 + i), symbol: i === 1 ? 'BTC' : `C${i}`, name: i === 1 ? 'Bitcoin' : `Coin ${i}`, nameid: i === 1 ? 'bitcoin' : `coin-${i}`, rank: i, price_usd: String(95000 / i), percent_change_24h: '0.5', percent_change_1h: '0.1', percent_change_7d: '2.2', price_btc: String(1 / i), market_cap_usd: String(1.9e12 / i), volume24: 3.1e10 / i, volume24a: 2.9e10 / i, csupply: '19800000.00', tsupply: '19800000', msupply: '21000000' });
  const markets = { 90: [{ name: 'Binance', base: 'BTC', quote: 'USDT', price: 95002, price_usd: 95002, volume: 25000, volume_usd: 2375050000, time: 1766656800 }, { name: 'Kraken', base: 'BTC', quote: 'USD', price: 95010, price_usd: 95010, volume: 3000, volume_usd: 285030000, time: 1766656800 }], 80: [{ name: 'Binance', base: 'ETH', quote: 'USDT', price: 3400, price_usd: 3400, volume: 150000, volume_usd: 510000000, time: 1766656800 }] };
  const handler = (req) => {
    if (req.path === '/api/tickers/') {
      const start = Number(req.query.get('start') || 0); const limit = Math.min(Number(req.query.get('limit') || 100), 100);
      return { json: { data: coins.slice(start, start + limit), info: { coins_num: coins.length, time: 1766656800 } } };
    }
    if (req.path === '/api/global/') return { json: [{ coins_count: coins.length, active_markets: 31000, total_mcap: 3.4e12, total_volume: 1.1e11, btc_d: '55.8', eth_d: '12.1', mcap_change: '0.4', volume_change: '-3.2', avg_change_percent: '0.6', volume_ath: 3.9e12, mcap_ath: 4.1e12 }] };
    if (req.path === '/api/exchanges/') return { json: { 5: { id: '5', name: 'Binance', name_id: 'binance', volume_usd: 1.2e10, active_pairs: 1500, url: 'https://www.binance.com', country: 'Malta' }, 7: { id: '7', name: 'Kraken', name_id: 'kraken', volume_usd: 9e8, active_pairs: 600, url: 'https://www.kraken.com', country: 'United States' } } };
    if (req.path === '/api/coin/markets/') return { json: markets[req.query.get('id')] || [] };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { markets[90].push({ name: 'Bitstamp', base: 'BTC', quote: 'EUR', price: 90000, price_usd: 95020, volume: 800, volume_usd: 76016000, time: 1766743200 }); } };
};

module.exports = { createCoinloreApi, ORIGIN };
