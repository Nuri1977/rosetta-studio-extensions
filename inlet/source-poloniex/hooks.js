'use strict';
// Code the Poloniex config cannot say on its own.
//
// - poloniexCandles: a candle comes as a list [low, high, open, close,
//   amount (quote), quantity (base), buy taker amount, buy taker quantity,
//   trade count, ts, weighted average, interval, start time, close time],
//   numbers as texts and times in milliseconds; this makes one record of each.

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
const poloniexCandles = (body) => (Array.isArray(body) ? body : []).filter(Array.isArray).map((c) => ({
  low: num(c[0]), high: num(c[1]), open: num(c[2]), close: num(c[3]), amount: num(c[4]), quantity: num(c[5]), buy_taker_amount: num(c[6]), buy_taker_quantity: num(c[7]), trade_count: num(c[8]), weighted_average: num(c[10]), start_time: num(c[12]), close_time: num(c[13]),
}));

module.exports = { poloniexCandles };
