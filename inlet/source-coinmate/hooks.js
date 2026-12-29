'use strict';
// Code the Coinmate config cannot say on its own.
//
// - dataByKey(body): the tickerAll answer puts the tickers in an object keyed
//   by pair under data ({ "data": { "BTC_EUR": { ... } } }); this turns it
//   into a list of records, with the pair as `key`.

const dataByKey = (body) => {
  const d = body && body.data;
  return d && typeof d === 'object' && !Array.isArray(d) ? Object.entries(d).map(([key, v]) => ({ key, ...(v && typeof v === 'object' ? v : {}) })) : [];
};

module.exports = { dataByKey };
