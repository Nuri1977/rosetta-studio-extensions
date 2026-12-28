'use strict';
// Recorded loc.gov JSON API for the tests, written by hand in the shape of its
// documentation (loc.gov/apis/json-and-yaml/); NOT captured from the real API.
// Every item, collection and date in it is made up.
//
// No key. Add fo=json to a search, collection or format page: it answers
// { results, pagination: { current, next, previous, perpage, total, of } },
// where next is a full address or null; c is how many per page. An unknown
// collection is HTTP 404.

const ORIGIN = 'https://www.loc.gov';

const item = (n, title) => ({ id: `http://www.loc.gov/item/2026${n}/`, title, date: '1901', dates: ['1901'], description: [`A made-up item ${n}.`], subject: ['baseball', 'cards'], contributor: ['demo company'], original_format: ['photo, print, drawing'], online_format: ['image'], language: ['english'], location: ['united states'], partof: ['demo collection'], digitized: true, access_restricted: false, shelf_id: `DEMO ${n}`, image_url: [`https://tile.loc.gov/${n}.jpg`], url: `https://www.loc.gov/item/2026${n}/`, timestamp: '2026-11-01T12:00:00.000Z' });

const createLibraryOfCongressApi = () => {
  let items = [item(1, 'Card one'), item(2, 'Card two'), item(3, 'Card three')];
  const collections = [{ id: 'http://www.loc.gov/collections/demo-cards/', title: 'Demo Cards', date: '1887-1914', description: ['Made-up cards.'], subject: ['baseball'], partof: ['catalog'], items: 3, image_url: [], url: 'https://www.loc.gov/collections/demo-cards/' }];
  const page = (req, all) => {
    const per = Math.min(Number(req.query.get('c') || 25), 2); const sp = Number(req.query.get('sp') || 1);
    const q = new URLSearchParams(req.query); q.set('sp', String(sp + 1));
    return { json: { results: all.slice((sp - 1) * per, sp * per), pagination: { current: sp, next: sp * per < all.length ? `${ORIGIN}${req.path}?${q}` : null, previous: null, perpage: per, total: Math.ceil(all.length / per), of: all.length } } };
  };
  const handler = (req) => {
    if (req.query.get('fo') !== 'json') return { status: 200, text: '<html>loc.gov</html>' };
    if (req.path === '/collections/') return page(req, collections);
    if (req.path === '/collections/demo-cards/' || req.path === '/search/' || req.path === '/photos/') {
      const q = (req.query.get('q') || '').toLowerCase();
      return page(req, items.filter((i) => !q || q.split(' ').some((w) => i.subject.includes(w))));
    }
    return { status: 404, text: '<html>Not found</html>' };
  };
  return { handler, advance: () => { items = [...items, item(4, 'Card four')]; } };
};

module.exports = { createLibraryOfCongressApi, ORIGIN };
