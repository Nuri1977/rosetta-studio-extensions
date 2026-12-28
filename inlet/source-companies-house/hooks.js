'use strict';
// Code the Companies House config cannot say on its own.
//
// readNewCompanies: the advanced company search answers HTTP 404 when no
// company matches (a day with no incorporations that fit the SIC codes or
// location), where most APIs answer an empty list. The engine treats every
// 404 as an error, so this stream is read here: the same request the config
// would send (its address, sign-in and retries, through `send`), one
// incorporation day per slice, 5,000 companies a page by start_index, and a
// 404 that the search itself sent (a JSON body with its kind or items) ends
// the list. A 404 without that body (a wrong address) is still an error.

const isEmptySearch = (error) => !!(error && error.status === 404 && error.body && typeof error.body === 'object' && (Array.isArray(error.body.items) || String(error.body.kind || '').startsWith('search')));

async function* readNewCompanies({ slice, config, send, signal }) {
  const day = String((slice && slice.start) || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const query = { incorporated_from: day, incorporated_to: day, size: 5000 };
  const sic = String((config && config.sic_codes) || '').replace(/\s/g, '');
  const location = String((config && config.location) || '').trim();
  if (sic) query.sic_codes = sic;
  if (location) query.location = location;
  for (let start = 0; ; start += 5000) {
    if (signal && signal.aborted) return;
    let res;
    try {
      res = await send({ path: '/advanced-search/companies', query: { ...query, start_index: start } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (isEmptySearch(error)) return;
      throw error;
    }
    const items = (res.body && res.body.items) || [];
    for (const item of items) yield item;
    if (items.length < 5000) return;
  }
}

module.exports = { readNewCompanies };
