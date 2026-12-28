'use strict';
// Code the HTX config cannot say on its own.
//
// - data: HTX answers HTTP 200 also when it refuses a request
//   ({ status: "error", "err-code", "err-msg" }); this stops the sync with
//   that reason. Otherwise it gives the data list, with the answer's ts (when
//   HTX answered) on each record as _ts for the tickers stream.

const data = (body) => {
  if (!body || body.status === 'error' || (body.code !== undefined && body.code !== 200 && !body.status)) {
    throw new Error(`HTX refused the request: ${(body && (body['err-msg'] || body.message || body['err-code'])) || 'no reason given'}`);
  }
  return (Array.isArray(body.data) ? body.data : []).map((r) => (body.ts ? { ...r, _ts: body.ts } : r));
};

module.exports = { data };
