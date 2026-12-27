'use strict';
// Recorded Tapfiliate REST API 1.6 for the tests, written by hand in the shape
// of Tapfiliate's API documentation (tapfiliate.com/docs/rest); NOT captured
// from a real account. Every name and address in it is made up.
//
// X-Api-Key: <key>. Lists are plain arrays of 25 and page with ?page= and a
// Link header (rel="next"); conversions take date_from (YYYY-MM-DD).
// Errors are { errors: [{ message }] }.

const ORIGIN = 'https://api.tapfiliate.com';
const KEY = 'tf-example-key-0000';
const DAY = 24 * 3600 * 1000;

const createTapfiliateApi = () => {
  let calls = 0;
  const T0 = Date.now() - 50 * DAY;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, '+00:00');
  const aff = (k) => ({ id: `aff${k}`, firstname: `First${k}`, lastname: 'Example' });
  const data = {
    programs: [{ id: 'main-program', title: 'Main', currency: 'EUR', cookie_time: 45, default_landing_page_url: 'https://shop.example.com', recurring: true, recurring_cap: 12, recurring_period_days: 30, program_category: { id: 1, name: 'SaaS' } }],
    affiliates: Array.from({ length: 60 }, (_, k) => ({ ...aff(k), email: `aff${k}@example.com`, company: { name: k % 2 ? `Partner ${k}` : null }, address: { address: '', postal_code: '', city: '', country: { code: 'DE', name: 'Germany' } }, parent_id: null, affiliate_group_id: k % 3 ? 'g1' : null, meta_data: {}, custom_fields: { site: 'blog' }, created_at: iso(T0 + k * 3600000) })),
    'affiliate-groups': [{ id: 'g1', title: 'Bloggers', affiliate_count: 40 }],
    customers: [1, 2].map((id) => ({ id, customer_id: `cus_${id}`, status: 'paying', program: { id: 'main-program' }, affiliate: aff(id), meta_data: {}, created_at: iso(T0 + id * DAY) })),
    conversions: Array.from({ length: 40 }, (_, k) => ({ id: 500 + k, external_id: `ord_${k}`, amount: 49.5, program: { id: 'main-program', title: 'Main', currency: 'EUR' }, affiliate: aff(k % 5), customer: { id: 1, customer_id: 'cus_1', status: 'paying' }, click: { created_at: iso(T0 + k * DAY - 3600000), referrer: 'https://blog.example.org', landing_page: 'https://shop.example.com' }, commissions: [{ id: 900 + k, amount: 9.9, approved: null }], meta_data: {}, warnings: null, created_at: iso(T0 + k * DAY) })),
    commissions: Array.from({ length: 40 }, (_, k) => ({ id: 900 + k, amount: 9.9, currency: 'EUR', approved: k < 30 ? true : null, final: k < 30, kind: 'regular', commission_type: 'standard', conversion_sub_amount: 49.5, comment: null, affiliate: aff(k % 5), conversion: { id: 500 + k }, created_at: iso(T0 + k * DAY) })),
    payments: [{ id: 77, amount: 99, currency: 'EUR', affiliate: aff(1), created_at: iso(T0 + 31 * DAY) }],
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { errors: [{ message: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests' }] } };
    const m = req.path.match(/^\/1\.6\/([\w-]+)\/$/);
    if (!m || !data[m[1]]) return { status: 404, json: { errors: [{ message: 'Not found' }] } };
    let all = data[m[1]];
    const from = req.query.get('date_from');
    if (m[1] === 'conversions' && from) all = all.filter((c) => c.created_at.slice(0, 10) >= from);
    const page = Number(req.query.get('page') || 1);
    const pages = Math.ceil(all.length / 25);
    const qs = new URLSearchParams(req.query); qs.set('page', String(page + 1));
    const headers = page < pages ? { link: `<${ORIGIN}${req.path}?${qs}>; rel="next", <${ORIGIN}${req.path}?page=${pages}>; rel="last"` } : {};
    return { headers, json: all.slice((page - 1) * 25, page * 25) };
  };
  const advance = () => {
    data.commissions[35] = { ...data.commissions[35], approved: true, final: true };
    data.conversions.push({ ...data.conversions[0], id: 600, external_id: 'ord_new', created_at: iso(Date.now()) });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createTapfiliateApi, ORIGIN };
