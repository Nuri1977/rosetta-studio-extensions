'use strict';
// Code the Dolibarr config cannot say on its own.
//
// Dolibarr's REST lists page with ?limit and ?page (from 0), and answer 404
// ("No ... found") instead of an empty list when a page has nothing, which
// happens whenever a list ends on a full page. Each read hook pages through
// one list, sorted by row id, and takes that 404 as the end.

const SIZE = 100;

const list = (path) => async function* read({ send, signal }) {
  for (let page = 0; ; page += 1) {
    if (signal && signal.aborted) return;
    let res;
    try {
      res = await send({ path, query: { sortfield: 't.rowid', sortorder: 'ASC', limit: SIZE, page: '{{ dolibarr.page }}' } }, { dolibarr: { page } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 404) return;
      throw error;
    }
    const rows = Array.isArray(res.body) ? res.body : [];
    yield* rows;
    if (rows.length < SIZE) return;
  }
};

module.exports = {
  readThirdparties: list('/thirdparties'),
  readContacts: list('/contacts'),
  readProducts: list('/products'),
  readInvoices: list('/invoices'),
  readOrders: list('/orders'),
  readUsers: list('/users'),
};
