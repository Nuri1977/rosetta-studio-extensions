'use strict';
// Recorded Donorbox API (v1) for the tests, written by hand in the shape of
// Donorbox's API documentation (github.com/donorbox/donorbox-api); NOT
// captured from a real organization. Every name in it is made up.
//
// HTTP basic auth (login email, API key) on donorbox.org/api/v1. Lists take
// page and per_page (at most 100) and answer a bare JSON list; donations
// take date_from and order. One 429 on the way.

const ORIGIN = 'https://donorbox.org';
const EMAIL = 'ana@hope.example';
const KEY = 'donorbox_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const DAY = 86400000;

const createDonorboxApi = () => {
  let calls = 0;
  const camp = (k) => ({ id: k, name: `Campaign ${k}` });
  const data = {
    campaigns: [1, 2].map((k) => ({ id: k, name: `Campaign ${k}`, slug: `campaign-${k}`, currency: 'usd', created_at: iso(T0), updated_at: iso(T0), goal_amt: '5000.0', formatted_goal_amount: '$5,000', total_raised: '1250.5', formatted_total_raised: '$1,250.50', donations_count: 25 })),
    donors: [],
    donations: [],
    plans: [1, 2, 3].map((k) => ({ id: 300 + k, campaign: camp(1), donor: { id: k, name: `Donor ${k}` }, type: 'monthly', amount: '10.0', formatted_amount: '$10', payment_method: 'Stripe', started_at: '2026-01-05', last_donation_date: iso(T0 + 5 * DAY), next_donation_date: '2026-02-05', status: k === 3 ? 'cancelled' : 'active' })),
    events: [{ id: 41, name: 'Gala', slug: 'gala', description: 'Spring gala', start_date_time: iso(T0 + 60 * DAY), end_date_time: iso(T0 + 60 * DAY + 4 * 3600000), timezone: 'UTC', currency: 'usd', tickets_sold: 2, total_raised: '200.0', created_at: iso(T0), updated_at: iso(T0) }],
    tickets: [1, 2].map((k) => ({ id: 500 + k, event: { id: 41, name: 'Gala' }, ticket_type: 'General', amount: '100.0', currency: 'usd', status: 'paid', name: `Guest ${k}`, email: `guest${k}@hope.example`, created_at: iso(T0 + k * DAY) })),
  };
  for (let k = 1; k <= 130; k += 1) data.donors.push({ id: k, created_at: iso(T0), updated_at: iso(T0), first_name: 'Donor', last_name: `${k}`, email: `donor${k}@hope.example`, phone: null, address: null, city: 'Springfield', state: null, zip_code: null, country: 'US', employer: null, occupation: null, comment: null, donations_count: 2, last_donation_at: iso(T0 + 3 * DAY), total: [{ currency: 'usd', value: 20 }] });
  const addDonation = (k) => data.donations.push({ id: 1000 + k, campaign: camp((k % 2) + 1), donor: { id: (k % 130) + 1, name: 'Donor', email: `donor${(k % 130) + 1}@hope.example` }, amount: '10.0', formatted_amount: '$10', converted_amount: '10.0', converted_net_amount: '9.41', amount_refunded: '0.0', processing_fee: 0.59, currency: 'usd', converted_currency: 'usd', recurring: k % 5 === 0, first_recurring_donation: k === 5, stripe_charge_id: `ch_${k}`, status: 'paid', donation_type: 'stripe', donation_date: iso(T0 + k * 3600000), anonymous_donation: false, gift_aid: false, designation: null, join_mailing_list: true, comment: k === 1 ? 'For the kids' : null, donating_company: null, plan_id: k % 5 === 0 ? 301 : null, questions: [] });
  for (let k = 0; k < 250; k += 1) addDonation(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${EMAIL}:${KEY}`).toString('base64')}`) return { status: 401, json: { error: 'You need to sign in or sign up before continuing.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    const name = req.path.replace('/api/v1/', '');
    let rows = data[name];
    if (!rows) return { status: 404, json: { error: 'Not found' } };
    const from = req.query.get('date_from');
    if (name === 'donations' && from) rows = rows.filter((d) => d.donation_date.slice(0, 10) >= from);
    const per = Math.min(Number(req.query.get('per_page') || 50), 100);
    const n = Number(req.query.get('page') || 1);
    return { json: rows.slice((n - 1) * per, n * per) };
  };
  return { email: EMAIL, key: KEY, handler, advance: () => { addDonation(250); data.campaigns[0].name = 'Campaign 1, renamed'; } };
};

module.exports = { createDonorboxApi, ORIGIN };
