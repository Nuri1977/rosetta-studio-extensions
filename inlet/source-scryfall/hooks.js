'use strict';
// Code the Scryfall config cannot say on its own.
//
// - readCards: a search with no match answers 404 (object "error", code
//   "not_found"), which is the usual answer on a sync with no new cards; this
//   hook reads the search page by page (next_page while has_more) and treats
//   that 404 as no cards. The search adds date>= the saved day to the user's
//   query and asks oldest release first.

async function* readCards({ vars, config, start, send }) {
  const day = String(start || '').slice(0, 10);
  const q = day ? `(${vars.q}) date>=${day}` : vars.q;
  let req = { path: '/cards/search', query: { q, order: 'released', dir: 'asc', unique: config.unique || 'prints', include_extras: 'false' } };
  for (let n = 0; req && n < 2000; n += 1) {
    let res;
    try {
      res = await send(req); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 404) return;
      throw error;
    }
    const body = res.body || {};
    yield* body.data || [];
    req = body.has_more && body.next_page ? { url: body.next_page } : null;
  }
}

module.exports = { readCards };
