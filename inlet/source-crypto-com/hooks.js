'use strict';
// Code the Crypto.com Exchange config cannot say on its own.
//
// - candles: public/get-candlestick gives at most 300 candles a request,
//   between a start_ts and an end_ts in Unix milliseconds, as { o, h, l, c,
//   v, t }. This reads one instrument (the slice) from the start time (the
//   saved open time, or the start date) to now, one window of 300 candles a
//   request, and names the fields.

const UNIT = { m: 60000, h: 3600000, D: 86400000, M: 30 * 86400000 };
const size = (tf) => { const m = String(tf).match(/^(\d+)([mhDM])$/); return m ? Number(m[1]) * UNIT[m[2]] : UNIT.D; };
const num = (v) => (v === undefined || v === null || v === '' ? null : Number(v));

async function* candles({ vars, start, slice, send }) {
  const end = Date.now();
  let from = Date.parse(start);
  if (!Number.isFinite(from)) from = end - 30 * UNIT.D;
  const step = 300 * size(vars.timeframe);
  while (from < end) {
    const to = Math.min(from + step, end);
    const res = await send({ path: '/public/get-candlestick', query: { instrument_name: slice.value, timeframe: vars.timeframe, count: '300', start_ts: String(from), end_ts: String(to) } }); // eslint-disable-line no-await-in-loop
    for (const c of (res.body && res.body.result && res.body.result.data) || []) {
      if (c.t >= from && c.t < to) yield { instrument_name: slice.value, timeframe: vars.timeframe, open_time: c.t, open: num(c.o), high: num(c.h), low: num(c.l), close: num(c.c), volume: num(c.v) };
    }
    from = to;
  }
}

module.exports = { candles };
