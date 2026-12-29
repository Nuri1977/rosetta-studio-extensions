'use strict';
// Recorded NDAX API for the tests, written by hand in the shape of the
// documented public APIs (apidoc.ndax.io: AP/GetProducts and AP/GetInstruments
// with OMSId on api.ndax.io:8443, and core.ndax.io/v1/ticker keyed by market
// and v1/trades?market_pair=); NOT captured from the real service. The prices
// are made up.

const ORIGIN = 'https://api.ndax.io:8443';
const CORE_ORIGIN = 'https://core.ndax.io';

const createNdaxApi = () => {
  const trades = [
    { trade_id: 7700002, price: 130010.0, base_volume: 0.0025, quote_volume: 325.03, timestamp: 1766829660000, type: 'buy' },
    { trade_id: 7700001, price: 130000.0, base_volume: 0.001, quote_volume: 130.0, timestamp: 1766829600000, type: 'sell' },
  ];
  const ap = (req) => {
    if (req.query.get('OMSId') !== '1') return { status: 400, json: { result: false, errormsg: 'Invalid OMSId', errorcode: 100 } };
    if (req.path === '/AP/GetProducts') return { json: [{ OMSId: 1, ProductId: 1, Product: 'BTC', ProductFullName: 'Bitcoin', ProductType: 'CryptoCurrency', DecimalPlaces: 8, TickSize: 0.00000001, NoFees: false, IsDisabled: false, MarginEnabled: false }, { OMSId: 1, ProductId: 3, Product: 'CAD', ProductFullName: 'Canadian Dollar', ProductType: 'NationalCurrency', DecimalPlaces: 2, TickSize: 0.01, NoFees: false, IsDisabled: false, MarginEnabled: false }] };
    if (req.path === '/AP/GetInstruments') return { json: [{ OMSId: 1, InstrumentId: 1, Symbol: 'BTCCAD', Product1: 1, Product1Symbol: 'BTC', Product2: 3, Product2Symbol: 'CAD', InstrumentType: 'Standard', VenueInstrumentId: 1, VenueId: 1, SortIndex: 0, SessionStatus: 'Running', PreviousSessionStatus: 'Stopped', SessionStatusDateTime: '2026-12-01T00:00:00Z', SelfTradePrevention: true, QuantityIncrement: 0.00000001, PriceIncrement: 0.01, MinimumQuantity: 0.0001, MinimumPrice: 1, IsDisable: false }] };
    return { status: 404, json: { result: false, errormsg: 'Endpoint Not Found', errorcode: 104 } };
  };
  const core = (req) => {
    if (req.path === '/v1/ticker') return { json: { BTC_CAD: { base_id: 1, quote_id: 3, last_price: 130010.0, base_volume: 12.5, quote_volume: 1625125.0, isFrozen: false }, ETH_CAD: { base_id: 4, quote_id: 3, last_price: 4650.0, base_volume: 140.2, quote_volume: 651930.0, isFrozen: false } } };
    if (req.path === '/v1/trades') {
      if (req.query.get('market_pair') !== 'BTC_CAD') return { status: 400, json: { message: 'Invalid market pair' } };
      return { json: trades };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { ap, core, advance: () => { trades.unshift({ trade_id: 7700003, price: 130020.0, base_volume: 0.0005, quote_volume: 65.01, timestamp: 1766829720000, type: 'buy' }); } };
};

module.exports = { createNdaxApi, ORIGIN, CORE_ORIGIN };
