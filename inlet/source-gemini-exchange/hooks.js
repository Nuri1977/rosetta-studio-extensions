'use strict';
// Code the Gemini Exchange config cannot say on its own.
//
// - candles: a candle comes as a list [time in ms, open, high, low, close,
//   volume], newest first; this makes one record of each, and leaves out
//   candles before the start date in the settings (Gemini takes no start).

const candles = (body, scope) => {
  const from = scope && scope.config && scope.config.start_date ? Date.parse(`${scope.config.start_date}T00:00:00Z`) : null;
  return (Array.isArray(body) ? body : []).filter(Array.isArray)
    .map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume }))
    .filter((c) => !Number.isFinite(from) || from === null || c.time >= from);
};

module.exports = { candles };
