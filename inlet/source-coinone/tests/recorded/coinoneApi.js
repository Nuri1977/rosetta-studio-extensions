'use strict';
// Recorded Coinone answers for the tests, written by hand in the shape of the
// Coinone public API v2 documentation (docs.coinone.co.kr); NOT captured from
// the real service. Every price and trade in it is made up.
//
// /public/v2/currencies, /markets/{quote}, /ticker_new/{quote}[/{target}] and
// /trades/{quote}/{target}?size= answer { result, error_code, server_time,
// <list> }; an unknown coin is result "error" with an error code.

const ORIGIN = 'https://api.coinone.co.kr';
const M = 60000;

const createCoinoneApi = (nowMs) => {
  const C = { BTC: 140000000, ETH: 5000000, XRP: 3000 };
  let last = nowMs - 300 * M;
  const ok = (key, list) => ({ json: { result: 'success', error_code: '0', server_time: last, [key]: list } });
  const err = (code, msg) => ({ json: { result: 'error', error_code: code, error_msg: msg } });
  const tick = (t) => ({ quote_currency: 'KRW', target_currency: t, timestamp: last, high: String(C[t] * 1.02), low: String(C[t] * 0.98), first: String(C[t] * 0.99), last: String(C[t]), quote_volume: '12345678', target_volume: '12.3', best_asks: [{ price: String(C[t] + 1000), qty: '0.5' }], best_bids: [{ price: String(C[t] - 1000), qty: '0.4' }], id: String(last) });
  const handler = (req) => {
    const [, , , call, quote, target] = req.path.split('/');
    if (call === 'currencies') return ok('currencies', [...Object.keys(C), 'KRW'].map((s) => ({ name: s, symbol: s, deposit_status: 'normal', withdraw_status: 'normal', deposit_confirm_count: 2, max_precision: 8, deposit_fee: '0', withdrawal_min_amount: '0.001', withdrawal_fee: '0.0005' })));
    if (quote !== 'KRW') return err('405', 'Unsupported quote currency');
    if (target && !C[target]) return err('107', `Parameter error: unknown target_currency ${target}`);
    if (call === 'markets') return ok('markets', Object.keys(C).map((t) => ({ quote_currency: 'KRW', target_currency: t, price_unit: '1000', qty_unit: '0.0001', max_order_amount: '1000000000', max_price: '1000000000', max_qty: '1000', min_order_amount: '5000', min_price: '1000', min_qty: '0.0001', order_book_units: ['1000', '10000'], maintenance_status: 0, trade_status: 1, order_types: ['limit', 'market'] })));
    if (call === 'ticker_new') return ok('tickers', Object.keys(C).filter((t) => !target || t === target).map(tick));
    if (call !== 'trades' || !target) return { status: 404, json: { result: 'error', error_code: '404', error_msg: 'Not found' } };
    const n = Math.min(Number(req.query.get('size') || 200), 200);
    const out = [];
    for (let t = last, i = 0; i < n; t -= M, i += 1) out.push({ id: `${t}${Object.keys(C).indexOf(target)}`, timestamp: t, price: String(C[target] + ((t / M) % 5) * 1000), qty: '0.0021', is_seller_maker: (t / M) % 2 === 0 });
    return ok('transactions', out);
  };
  const advance = () => { last += 15 * M; };
  return { handler, advance };
};

module.exports = { createCoinoneApi, ORIGIN };
