'use strict';
// Recorded BitPay public API for the tests, written by hand in the shape of
// the documented API (developer.bitpay.com: GET /currencies and
// /rates/{baseCurrency}, answers as { data: [...] }, sent with
// X-Accept-Version 2.0.0); NOT captured from the real service. The rates
// are made up.

const ORIGIN = 'https://bitpay.com';

const createBitpayApi = () => {
  const rates = { BTC: [{ code: 'BTC', name: 'Bitcoin', rate: 1 }, { code: 'USD', name: 'US Dollar', rate: 95000.5 }, { code: 'EUR', name: 'Eurozone Euro', rate: 90100.25 }], ETH: [{ code: 'BTC', name: 'Bitcoin', rate: 0.0358 }, { code: 'USD', name: 'US Dollar', rate: 3400.1 }] };
  const handler = (req) => {
    if (req.headers['x-accept-version'] !== '2.0.0') return { status: 400, json: { error: 'Missing X-Accept-Version header' } };
    if (req.path === '/currencies') return { json: { data: [{ code: 'BTC', symbol: '฿', precision: 8, exchangePctFee: 100, payoutEnabled: true, name: 'Bitcoin', plural: 'Bitcoin', alts: 'btc', minimum: 0.000006, sanctioned: false, decimals: '100000000', chain: 'BTC' }, { code: 'USD', symbol: '$', precision: 2, exchangePctFee: 100, payoutEnabled: true, name: 'US Dollar', plural: 'US Dollars', alts: 'usd bucks', minimum: 0.01, sanctioned: false, decimals: '100', chain: null }, { code: 'ETH', symbol: 'Ξ', precision: 6, payoutEnabled: true, name: 'Ether', plural: 'Ether', alts: 'eth', minimum: 0.000001, sanctioned: false, decimals: '1000000000000000000', chain: 'ETH' }] } };
    const m = req.path.match(/^\/rates\/([^/]+)$/);
    if (m) return rates[m[1]] ? { json: { data: rates[m[1]] } } : { status: 404, json: { error: 'Currency not supported' } };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { rates.BTC[1] = { ...rates.BTC[1], rate: 95500 }; } };
};

module.exports = { createBitpayApi, ORIGIN };
