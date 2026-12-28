'use strict';
// Recorded Deribit public API for the tests, written by hand in the shape of
// its documentation (docs.deribit.com, public methods over HTTP GET); NOT
// captured from the real API. Every value in it is made up.
//
// Public methods need no key and answer { jsonrpc, result, usIn, usOut,
// usDiff, testnet }. A bad parameter is HTTP 400 with { error: { code,
// message, data: { param, reason } } }. get_tradingview_chart_data takes
// start_timestamp and end_timestamp in ms and answers one list per field.

const ORIGIN = 'https://www.deribit.com';
const KNOWN = ['BTC', 'ETH'];
const DAY = 86400000;

const createDeribitApi = () => {
  let days = 3;
  let calls = 0;
  const wrap = (result) => ({ json: { jsonrpc: '2.0', result, usIn: 1766916000000000, usOut: 1766916000000400, usDiff: 400, testnet: false } });
  const bad = (param) => ({ status: 400, json: { jsonrpc: '2.0', error: { code: -32602, message: 'Invalid params', data: { reason: 'wrong format', param } }, testnet: false } });
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 5) return { status: 429, json: { jsonrpc: '2.0', error: { code: 10028, message: 'too_many_requests' } } };
    const p = req.path.replace('/api/v2/public', '');
    if (p === '/get_currencies') return wrap(KNOWN.map((c) => ({ coin_type: c === 'BTC' ? 'BITCOIN' : 'ETHER', currency: c, currency_long: c === 'BTC' ? 'Bitcoin' : 'Ethereum', fee_precision: 4, min_confirmations: 1, min_withdrawal_fee: 0.0001, withdrawal_fee: 0.0002, withdrawal_priorities: [] })));
    if (p === '/get_instruments' || p === '/get_book_summary_by_currency') {
      const c = q.get('currency');
      if (!KNOWN.includes(c)) return bad('currency');
      if (q.get('kind') && q.get('kind') !== 'future') return wrap([]);
      const names = [`${c}-PERPETUAL`, `${c}-27MAR27`];
      if (p === '/get_instruments') return wrap(names.map((n, i) => ({ instrument_name: n, instrument_id: (c === 'BTC' ? 100 : 200) + i, kind: 'future', base_currency: c, quote_currency: 'USD', counter_currency: 'USD', settlement_currency: c, settlement_period: i ? 'month' : 'perpetual', price_index: `${c.toLowerCase()}_usd`, is_active: true, tick_size: 0.5, contract_size: 10, min_trade_amount: 10, maker_commission: 0, taker_commission: 0.0005, max_leverage: 50, creation_timestamp: 1534242287000, expiration_timestamp: i ? 1806134400000 : 32503708800000 })));
      return wrap(names.map((n, i) => ({ instrument_name: n, base_currency: c, quote_currency: 'USD', volume: 1234.5, volume_usd: 117000000, open_interest: 50000, last: c === 'BTC' ? 95000 : 3300, mark_price: c === 'BTC' ? 95001.2 : 3300.4, mid_price: 95000.25, bid_price: 95000, ask_price: 95000.5, high: 95500, low: 94100, price_change: 0.12, estimated_delivery_price: 94998.1, current_funding: i ? undefined : 0.00001, funding_8h: i ? undefined : 0.00003, creation_timestamp: 1766916000000 })));
    }
    if (p === '/get_tradingview_chart_data') {
      const n = q.get('instrument_name'); const from = Number(q.get('start_timestamp')); const to = Number(q.get('end_timestamp'));
      if (!['BTC-PERPETUAL', 'ETH-PERPETUAL'].includes(n)) return bad('instrument_name');
      if (q.get('resolution') !== '1D' || !(from > 0) || !(to > from)) return bad('resolution');
      const b = n.startsWith('BTC') ? 95000 : 3300;
      const ticks = Array.from({ length: days }, (_, k) => Date.UTC(2026, 11, 20 + k)).filter((t) => t >= from && t <= to);
      const k0 = (t) => (t - Date.UTC(2026, 11, 20)) / DAY;
      return wrap({ status: 'ok', ticks, open: ticks.map((t) => b + k0(t) * 10), high: ticks.map((t) => b + k0(t) * 10 + 50), low: ticks.map((t) => b + k0(t) * 10 - 50), close: ticks.map((t) => b + k0(t) * 10 + 5), volume: ticks.map(() => 12.5), cost: ticks.map(() => 1187500) });
    }
    return { status: 404, json: { jsonrpc: '2.0', error: { code: -32601, message: 'Method not found' } } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createDeribitApi, ORIGIN };
