'use strict';
// Code the Coinone config cannot say on its own.
//
// - list: Coinone answers { result, error_code, server_time, <list> } with
//   the list under a name that depends on the call (currencies, markets,
//   tickers, transactions), and a refusal as result "error" with an error
//   code, even in an HTTP 200 answer. This gives the list, or stops the read
//   with Coinone's error.

const list = (body) => {
  if (!body || body.result !== 'success') throw new Error(`Coinone refused the request: ${(body && (body.error_msg || body.error_code)) || 'no reason given'}`);
  const found = Object.values(body).find((v) => Array.isArray(v));
  return found || [];
};

module.exports = { list };
