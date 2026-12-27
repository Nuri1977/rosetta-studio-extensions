'use strict';
// Recorded Affise answers for the tests, written by hand in the shape of the
// Affise API 3.0 documentation (api.affise.com/docs3.1); NOT captured from a
// real network. Every name in it is made up.
//
// The key goes in the API-Key header. Lists answer { status: 1, <name>: [...],
// pagination: { per_page, total_count, page, next_page } } and page with page
// and limit; conversions take date_from and date_to (days, both kept). Times
// come without a zone. Errors are { status: 2, error }; one 429 on the way.

const ORIGIN = 'https://api-acme.affise.com';
const KEY = 'affise_recorded_key';
const T0 = Date.UTC(2026, 9, 1);
const H = 3600000;
const at = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createAffiseApi = () => {
  let calls = 0;
  const offers = [];
  for (let k = 1; k <= 130; k += 1) offers.push({ id: k, offer_id: `${k}`, title: `Offer ${k}`, status: k % 10 ? 'active' : 'stopped', privacy: 'public', is_top: 0, url: `https://shop.example/?o=${k}`, preview_url: 'https://shop.example/', advertiser: `adv${k % 4}`, categories: ['Shopping'], payments: [{ countries: ['US'], revenue: 5, total: 3, currency: 'USD' }], caps: [], created_at: at(T0 - 90 * 24 * H), updated_at: at(T0) });
  const partners = [];
  for (let k = 1; k <= 20; k += 1) partners.push({ id: k, login: `aff${k}`, email: `aff${k}@co.example`, status: 'active', ref: null, country: 'US', manager: { id: 'm1', first_name: 'Lou' }, balance: { USD: { balance: 12.5, hold: 0 } }, created_at: at(T0 - 60 * 24 * H), updated_at: at(T0) });
  const conversion = (k) => ({ id: `cv${k}`, action_id: `a${k}`, status: k % 4 ? 'confirmed' : 'pending', click_id: `clk${k}`, offer: { offer_id: 1 + (k % 130), title: `Offer ${1 + (k % 130)}` }, partner: { id: 1 + (k % 20), login: `aff${1 + (k % 20)}` }, goal: '1', country: 'US', ip: '192.0.2.4', currency: 'USD', payouts: 3, revenue: 5, sub1: 'fb', sub2: null, sub3: null, created_at: at(T0 + k * 3 * H) });
  const conversions = [];
  for (let k = 1; k <= 150; k += 1) conversions.push(conversion(k));
  const page = (name, rows, q) => {
    const per = Number(q.get('limit') || 20);
    const n = Number(q.get('page') || 1);
    return { json: { status: 1, [name]: rows.slice((n - 1) * per, n * per), pagination: { per_page: per, total_count: rows.length, page: n, next_page: n * per < rows.length ? n + 1 : null } } };
  };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { status: 2, error: 'Not authorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 2, error: 'Too many requests' } };
    if (req.path === '/3.0/offers') return page('offers', offers, req.query);
    if (req.path === '/3.0/admin/partners') return page('partners', partners, req.query);
    if (req.path === '/3.0/stats/conversions') {
      const from = req.query.get('date_from');
      const to = req.query.get('date_to');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 400, json: { status: 2, error: 'date_from and date_to are required' } };
      return page('conversions', conversions.filter((c) => c.created_at.slice(0, 10) >= from && c.created_at.slice(0, 10) <= to), req.query);
    }
    return { status: 404, json: { status: 2, error: 'Not found' } };
  };
  const advance = () => {
    conversions.push(conversion(151));
    conversions[148].status = 'declined';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createAffiseApi, ORIGIN };
