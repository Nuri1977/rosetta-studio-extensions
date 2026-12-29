'use strict';
// What the Etherscan connector cannot say as config.
//
// pace: Etherscan's free plan allows 5 calls a second per key and answers
// more with HTTP 200 and a "rate limit" text, which the core cannot retry, so
// every request waits until 220 ms have passed since the one before it.
// records: Etherscan answers an error with HTTP 200 and status "0" too, so a
// read stops with that error (the address is read again on the next sync)
// rather than treating it as an empty page; "No transactions found" and the
// like are empty pages.

let last = 0;
const pace = async (scope) => {
  const wait = last + 220 - Date.now();
  if (wait > 0) await new Promise((resolve) => { setTimeout(resolve, wait); });
  last = Date.now();
  return { query: { apikey: scope.vars.key } };
};

const records = (body) => {
  if (body && Array.isArray(body.result)) return body.result;
  if (body && body.status === '0' && /^No (transactions|records) found/i.test(String(body.message || ''))) return [];
  const why = body && typeof body.result === 'string' ? body.result : body && body.message ? body.message : 'an answer it could not read';
  throw new Error(`Etherscan answered: ${why}`);
};

module.exports = { pace, records };
