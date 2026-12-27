'use strict';
// Recorded Sortly API for the tests, written by hand in the shape of
// Sortly's API documentation (developer.sortly.com); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer secret key on api.sortly.co/api/v1. /items and /custom_fields take
// page and per_page and answer { data, meta: { page, next_page_url,
// total_pages, total_count } }, items newest first. /units answers { data }.

const ORIGIN = 'https://api.sortly.co';
const KEY = 'sk_sortly_recorded';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createSortlyApi = () => {
  let calls = 0;
  const items = [];
  const add = (k) => items.push({ id: 3000 + k, name: k % 20 === 0 ? `Shelf ${k / 20}` : `Part ${k}`, type: k % 20 === 0 ? 'folder' : 'item', parent_id: k % 20 === 0 ? null : 3000 + Math.floor(k / 20) * 20, sid: `SXX${k}`, quantity: k % 20 === 0 ? 0 : k % 13, min_quantity: 2, price: k % 20 === 0 ? null : 1.5 + k, notes: '', tag_names: k % 4 ? [] : ['fragile'], custom_attribute_values: [{ custom_attribute_id: 1, value: `Bin ${k % 9}` }], photos: [], created_at: iso(T0 + k * 60000), updated_at: iso(T0 + k * 60000) });
  for (let k = 0; k < 240; k += 1) add(k);
  const fields = [{ id: 1, name: 'Bin', type: 'text', options: [] }, { id: 2, name: 'Condition', type: 'dropdown', options: ['New', 'Used'] }];
  const units = [{ id: 1, name: 'Piece', abbreviation: 'pc', unit_type: 'count' }, { id: 2, name: 'Meter', abbreviation: 'm', unit_type: 'length' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Invalid secret key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/v1/units') return { json: { data: units } };
    const all = { '/api/v1/items': [...items].reverse(), '/api/v1/custom_fields': fields }[req.path];
    if (!all) return { status: 404, json: { error: 'Not found' } };
    const per = Math.min(Number(req.query.get('per_page') || 10), 1000);
    const page = Number(req.query.get('page') || 1);
    const total = Math.ceil(all.length / per);
    return { json: { data: all.slice((page - 1) * per, page * per), meta: { page, total_pages: total, total_count: all.length, next_page_url: page < total ? `${ORIGIN}${req.path}?page=${page + 1}&per_page=${per}` : null } } };
  };
  return { key: KEY, handler, advance: () => { add(240); items[5].quantity = 0; items[5].updated_at = iso(T0 + 999 * 60000); } };
};

module.exports = { createSortlyApi, ORIGIN };
