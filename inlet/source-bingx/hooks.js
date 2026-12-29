'use strict';
// Code the BingX config cannot say on its own.
//
// - data: BingX answers { code, msg, data } and refuses a request with a code
//   other than 0, often in an HTTP 200 answer. The list is data itself, or
//   data.symbols for the spot pair list. This gives the list, or stops the
//   read with BingX's message.

const data = (body) => {
  if (!body || body.code !== 0) throw new Error(`BingX refused the request: ${(body && body.msg) || 'no reason given'} (${body && body.code})`);
  const d = body.data;
  if (Array.isArray(d)) return d;
  return (d && Array.isArray(d.symbols) && d.symbols) || [];
};

module.exports = { data };
