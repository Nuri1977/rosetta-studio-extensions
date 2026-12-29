'use strict';
// Code the LBank config cannot say on its own.
//
// - klines(body): the kline answer is a list of lists
//   ([time in seconds, open, high, low, close, volume], ...); this names the parts.

const klines = (body) => ((body && Array.isArray(body.data)) ? body.data.filter(Array.isArray).map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume })) : []);

module.exports = { klines };
