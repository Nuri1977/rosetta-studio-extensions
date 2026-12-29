'use strict';
// Code the Grid Status config cannot say on its own.
//
// - rows: each dataset has columns of its own (a fuel mix has one column per
//   fuel, prices have location and market), so this keeps the row whole as
//   values, takes interval_start_utc and interval_end_utc out, and joins the
//   row's other text columns into row_key, so that rows of one interval (one
//   per location, for example) keep apart under the stream's key.

const rows = (body) => ((body && body.data) || []).map((r) => {
  const key = Object.entries(r)
    .filter(([k, v]) => typeof v === 'string' && !/(_utc|_local|^interval_|^time$|^publish_time)/.test(k))
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, v]) => v)
    .join('|');
  return { interval_start_utc: r.interval_start_utc ?? r.time_utc ?? r.time, interval_end_utc: r.interval_end_utc ?? null, row_key: key, values: r };
});

module.exports = { rows };
