'use strict';
// Recorded Directus REST API for the tests, written by hand in the shape of
// Directus's API reference (docs.directus.io/reference); NOT captured from a
// real project. Every name in it is made up.
//
// Static token (Authorization: Bearer <token>). Every answer is { data };
// items take limit, offset and sort. Errors are { errors: [{ message,
// extensions: { code } }] }; one 429.

const ORIGIN = 'https://acme.directus.app';
const KEY = 'directus_recorded_token';

const createDirectusApi = () => {
  let calls = 0;
  const collections = [{ collection: 'directus_users', meta: { system: true }, schema: { name: 'directus_users' } }, { collection: 'products', meta: { icon: 'box' }, schema: { name: 'products' } }, { collection: 'orders', meta: { icon: 'receipt' }, schema: { name: 'orders' } }, { collection: 'shop', meta: { icon: 'folder' }, schema: null }];
  const fields = { products: [{ collection: 'products', field: 'id', type: 'integer', meta: { hidden: true }, schema: { is_primary_key: true } }, { collection: 'products', field: 'name', type: 'string', meta: {}, schema: { is_nullable: false } }], orders: [{ collection: 'orders', field: 'id', type: 'uuid', meta: {}, schema: { is_primary_key: true } }] };
  const items = { products: [], orders: [{ id: '8a1f6c2e-0000-4000-8000-000000000001', status: 'paid', total: 42.5 }] };
  const addProduct = (k) => items.products.push({ id: k + 1, name: `Product ${k}`, status: k % 4 ? 'published' : 'draft', price: (k % 9) + 0.99 });
  for (let k = 0; k < 410; k += 1) addProduct(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ message: 'Invalid user credentials.', extensions: { code: 'INVALID_CREDENTIALS' } }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests', extensions: { code: 'REQUESTS_EXCEEDED' } }] } };
    if (req.path === '/users/me') return { json: { data: { id: 'u1', email: 'reader@example.com' } } };
    if (req.path === '/collections') return { json: { data: collections } };
    let m = req.path.match(/^\/fields\/([a-z_]+)$/);
    if (m && fields[m[1]]) return { json: { data: fields[m[1]] } };
    m = req.path.match(/^\/items\/([a-z_]+)$/);
    if (m && items[m[1]]) {
      if (m[1] === 'directus_users') return { status: 403, json: { errors: [{ message: 'Forbidden', extensions: { code: 'FORBIDDEN' } }] } };
      const off = Number(req.query.get('offset') || 0);
      const lim = Number(req.query.get('limit') || 100);
      return { json: { data: items[m[1]].slice(off, off + lim) } };
    }
    return { status: 403, json: { errors: [{ message: "You don't have permission to access this.", extensions: { code: 'FORBIDDEN' } }] } };
  };
  return { key: KEY, handler, advance: () => addProduct(410) };
};

module.exports = { createDirectusApi, ORIGIN };
