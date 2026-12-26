'use strict';
// Recorded Rewardful API for the tests, written by hand in the shape of the
// Rewardful REST API documentation (developers.rewardful.com); NOT captured
// from a real account. Every name and number in it is made up.
//
// API secret as the user name of HTTP basic auth on
// https://api.getrewardful.com/v1. Lists take page and limit (up to 100) and
// answer { pagination: { previous_page, current_page, next_page, count, limit,
// total_pages, total_count }, data: [...] }. Errors are { error }; one 429.

const ORIGIN = 'https://api.getrewardful.com';
const SECRET = 'recorded_rewardful_secret';
const camp = { id: 'ae37c8ce-f82b-4e1b-9653-b802ae459a62', name: 'Friends program' };

const createRewardfulApi = () => {
  let calls = 0;
  const lists = {
    affiliates: [{ id: 'd0ed8392-8880-4f39-8715-60230f9eceab', created_at: '2026-01-09T16:18:59.920Z', updated_at: '2026-01-10T10:00:00.000Z', first_name: 'Jo', last_name: 'Park', email: 'jo@example.com', paypal_email: null, state: 'active', visitors: 100, leads: 42, conversions: 18, campaign: camp, links: [{ id: 'l1', url: 'https://www.example.com/?via=jo', token: 'jo' }], coupon: null }],
    referrals: [],
    commissions: [{ id: '39e68c88-d84a-4510-b3b4-43c75016a080', created_at: '2026-01-12T10:00:00.000Z', updated_at: '2026-01-12T10:00:00.000Z', amount: 3000, currency: 'USD', state: 'due', due_at: '2026-02-11T10:00:00.000Z', paid_at: null, voided_at: null, campaign: camp, sale: { id: 's1', currency: 'USD', sale_amount_cents: 10000, affiliate: { id: 'd0ed8392-8880-4f39-8715-60230f9eceab' } } }],
  };
  const add = (k) => lists.referrals.push({ id: `e523da29-6157-4aac-b4b5-${String(k).padStart(12, '0')}`, link: { id: 'l1', token: 'jo' }, visits: 1 + (k % 5), customer: k % 2 ? { id: `cus_${k}`, name: 'A buyer', email: 'buyer@example.com', platform: 'stripe' } : null, affiliate: { id: 'd0ed8392-8880-4f39-8715-60230f9eceab', email: 'jo@example.com' }, created_at: '2026-01-11T09:00:00.000Z', became_lead_at: null, became_conversion_at: k % 2 ? '2026-01-12T09:00:00.000Z' : null, expires_at: '2026-03-11T09:00:00.000Z', updated_at: '2026-01-12T09:00:00.000Z', deactivated_at: null, conversion_state: k % 2 ? 'conversion' : 'visitor' });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${SECRET}:`).toString('base64')}`) return { status: 401, json: { error: 'Invalid API Secret.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const list = lists[req.path.replace('/v1/', '')];
    if (!list) return { status: 404, json: { error: 'Not found' } };
    const limit = Math.min(Number(req.query.get('limit') || 25), 100);
    const p = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(list.length / limit));
    const data = list.slice((p - 1) * limit, p * limit);
    return { json: { pagination: { previous_page: p > 1 ? p - 1 : null, current_page: p, next_page: p < pages ? p + 1 : null, count: data.length, limit, total_pages: pages, total_count: list.length }, data } };
  };
  return { key: SECRET, handler, advance: () => add(215) };
};

module.exports = { createRewardfulApi, ORIGIN };
