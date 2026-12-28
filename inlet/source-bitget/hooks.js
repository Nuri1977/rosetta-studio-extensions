'use strict';
// Code the Bitget config cannot say on its own.
//
// - candles: Bitget gives at most 1,000 candles a request, between a
//   startTime and an endTime in Unix milliseconds, each as a list of text
//   values [time, open, high, low, close, base volume, USDT volume, quote
//   volume]. This reads one pair (the slice) from the start time (the saved
//   open time, or the start date) to now, one window of up to 1,000 candles a
//   request, and turns each list into a record.

const UNIT = { m: 60000, h: 3600000, d: 86400000 };
const ms = (step) => { const m = String(step).match(/^(\d+)([mhd])$/); return m ? Number(m[1]) * UNIT[m[2]] : 41 * UNIT.d; };
const num = (v) => (v === undefined || v === null || v === '' ? null : Number(v));

async function* candles({ vars, start, slice, send }) {
  const end = Date.now();
  let from = Date.parse(start);
  if (!Number.isFinite(from)) from = end - 30 * UNIT.d;
  const step = ms(vars.step);
  while (from < end) {
    const to = Math.min(from + step, end);
    const res = await send({ path: '/api/v2/spot/market/candles', query: { symbol: slice.value, granularity: vars.granularity, startTime: String(from), endTime: String(to), limit: '1000' } }); // eslint-disable-line no-await-in-loop
    for (const c of (res.body && res.body.data) || []) {
      yield { symbol: slice.value, granularity: vars.granularity, open_time: num(c[0]), open: num(c[1]), high: num(c[2]), low: num(c[3]), close: num(c[4]), base_volume: num(c[5]), usdt_volume: num(c[6]), quote_volume: num(c[7]) };
    }
    from = to;
  }
}

module.exports = { candles };
