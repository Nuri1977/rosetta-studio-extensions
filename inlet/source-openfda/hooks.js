'use strict';
// Code the openFDA config cannot say on its own.
//
// - readFda: openFDA pages with skip and limit (skip at most 25,000), filters
//   by a date range in the search parameter, and answers 404 NOT_FOUND when a
//   search matches nothing, which the core would take for a failure. This
//   reads one time window of one endpoint, 1,000 records a request, and
//   treats that 404 as no records. A window with more than 25,000 records
//   stops with a message to shorten it.
// - ymd: openFDA writes days as YYYYMMDD; this makes them YYYY-MM-DD.
//
// Every request goes through `send`, so it retries 429 and 5xx and names
// errors the config's way. The API key, when there is one, goes along as the
// api_key parameter.

const LIMIT = 1000;
const MAX_SKIP = 25000;

const compact = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');

const ymd = (value) => {
  const m = String(value ?? '').match(/^(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
};

// The days of a time window [start, end) as an openFDA range, both ends included
// (the day of the end only when the window ends after its midnight).
const range = (field, slice) => {
  const from = Date.parse(slice.start);
  const to = Date.parse(slice.end) - 1;
  return `${field}:[${compact(from)} TO ${compact(Math.max(from, to))}]`;
};

const readFda = (path, field) => async function* read({ vars, slice, send }) {
  for (let skip = 0; ; skip += LIMIT) {
    if (skip > MAX_SKIP) throw new Error(`openFDA allows at most ${MAX_SKIP} records a search, and ${path} has more between ${slice.start.slice(0, 10)} and ${slice.end.slice(0, 10)}. Choose a later start date.`);
    let res;
    try {
      res = await send({ path, query: { search: range(field, slice), sort: `${field}:asc`, limit: LIMIT, skip, ...(vars.key ? { api_key: vars.key } : {}) } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 404) return;
      throw error;
    }
    const results = (res.body && res.body.results) || [];
    for (const record of results) yield record;
    const total = Number(res.body && res.body.meta && res.body.meta.results && res.body.meta.results.total) || 0;
    if (results.length < LIMIT || skip + LIMIT >= total) return;
  }
};

module.exports = {
  ymd,
  readDrugEnforcement: readFda('/drug/enforcement.json', 'report_date'),
  readFoodEnforcement: readFda('/food/enforcement.json', 'report_date'),
  readDeviceEnforcement: readFda('/device/enforcement.json', 'report_date'),
  readDrugEvents: readFda('/drug/event.json', 'receivedate'),
};
