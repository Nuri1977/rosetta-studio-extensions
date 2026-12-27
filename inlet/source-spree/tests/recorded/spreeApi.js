'use strict';
// Recorded Spree Commerce Platform API (v2) for the tests, written by hand in
// the shape of Spree's API reference (spreecommerce.org/docs, Platform API);
// NOT captured from a real store. Every name in it is made up.
//
// An app token from POST /spree_oauth/token (client_credentials, scope admin),
// then "Authorization: Bearer" on /api/v2/platform. Lists are JSON:API
// ({ data: [{ id, type, attributes, relationships }], meta, links.next }),
// take per_page, page, sort and ransack filters such as
// filter[updated_at_gteq]. Errors are { error, error_description } or
// { error }; one 429 on the way.

const ORIGIN = 'https://shop.example.com';
const CLIENT_ID = 'spree_client';
const CLIENT_SECRET = 'spree_secret';
const TOKEN = 'spree_recorded_access_token';
const iso = (t) => new Date(t).toISOString();

const createSpreeApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const res = (type, id, attributes, relationships = {}) => ({ id: String(id), type, attributes, relationships });
  const orders = [];
  const add = (k, t) => orders.push(res('order', k + 1, { number: `R${100000000 + k}`, state: 'complete', email: `c${k}@acme.example`, currency: 'USD', item_count: 1, item_total: '19.99', adjustment_total: '0.0', promo_total: '0.0', tax_total: '0.0', ship_total: '5.0', total: '24.99', payment_total: '24.99', payment_state: 'paid', shipment_state: k % 2 ? 'shipped' : 'ready', considered_risky: false, channel: 'spree', completed_at: iso(t), canceled_at: null, created_at: iso(t), updated_at: iso(t) }, { user: { data: { id: '1', type: 'user' } } }));
  for (let k = 0; k < 230; k += 1) add(k, T0 + k * 3600000);
  const at = { created_at: iso(T0), updated_at: iso(T0) };
  const lists = {
    orders,
    products: [res('product', 1, { name: 'Spree Tote', slug: 'spree-tote', description: 'A bag', status: 'active', available_on: iso(T0), discontinue_on: null, meta_title: null, meta_description: null, promotionable: true, deleted_at: null, ...at })],
    variants: [res('variant', 1, { sku: 'TOTE-1', barcode: null, is_master: true, price: '19.99', currency: 'USD', cost_price: '8.0', weight: '0.5', position: 1, track_inventory: true, discontinue_on: null, deleted_at: null, ...at }, { product: { data: { id: '1', type: 'product' } } })],
    users: [res('user', 1, { email: 'ana@acme.example', first_name: 'Ana', last_name: 'B', accepts_email_marketing: false, completed_orders: 230, store_credits: [], ...at })],
    taxons: [res('taxon', 1, { name: 'Categories', permalink: 'categories', pretty_name: 'Categories', position: 0, depth: 0, is_root: true, is_leaf: false, description: null, ...at })],
    taxonomies: [res('taxonomy', 1, { name: 'Categories', position: 1, ...at })],
  };
  const page = (name, rows, q) => {
    const per = Number(q.get('per_page') || 25);
    const p = Number(q.get('page') || 1);
    const s = q.get('filter[updated_at_gteq]');
    const kept = s ? rows.filter((r) => Date.parse(r.attributes.updated_at) >= Date.parse(s)) : rows;
    const pages = Math.max(1, Math.ceil(kept.length / per));
    const link = (n) => { const u = new URL(`${ORIGIN}/api/v2/platform/${name}`); for (const [k, v] of q) u.searchParams.set(k, v); u.searchParams.set('page', String(n)); return u.toString(); };
    return { json: { data: kept.slice((p - 1) * per, p * per), meta: { count: Math.min(per, kept.length), total_count: kept.length, total_pages: pages }, links: { self: link(p), next: p < pages ? link(p + 1) : null, prev: p > 1 ? link(p - 1) : null } } };
  };
  const handler = (req) => {
    if (req.path === '/spree_oauth/token') {
      const b = req.body || {};
      if (b.grant_type !== 'client_credentials') return { status: 400, json: { error: 'unsupported_grant_type' } };
      if (b.client_id !== CLIENT_ID || b.client_secret !== CLIENT_SECRET) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed due to unknown client, no client authentication included, or unsupported authentication method.' } };
      return { json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 7200, scope: 'admin', created_at: Math.floor(Date.now() / 1000) } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'The access token is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const m = req.path.match(/^\/api\/v2\/platform\/([a-z]+)$/);
    if (m && lists[m[1]]) return page(m[1], lists[m[1]], req.query);
    return { status: 404, json: { error: 'The resource you were looking for could not be found.' } };
  };
  return { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, handler, advance: () => { const t = Date.now(); add(230, t); orders[0].attributes.shipment_state = 'returned'; orders[0].attributes.updated_at = iso(t); } };
};

module.exports = { createSpreeApi, ORIGIN };
