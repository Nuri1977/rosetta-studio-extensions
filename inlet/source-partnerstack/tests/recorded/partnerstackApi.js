'use strict';
// Recorded PartnerStack Vendor API v2 for the tests, written by hand in the
// shape of PartnerStack's API reference (docs.partnerstack.com: partnerships,
// customers, transactions, rewards, deals and groups); NOT captured from a
// real program. Every partner and amount in it is made up.
//
// Basic sign-in with the public key as user and the secret key as password.
// Lists answer { data: { items, has_more }, message, status }, paged with
// limit and starting_after (the key of the last item read). Times are Unix
// milliseconds and amounts are in cents.

const ORIGIN = 'https://api.partnerstack.com';
const PK = 'pk_recorded';
const SK = 'sk_recorded';

const createPartnerstackApi = () => {
  let calls = 0;
  const ms = (d) => Date.parse(`2026-12-${d}T10:00:00Z`);
  const groups = [{ key: 'group_default', name: 'Default', slug: 'default', default: true, archived: false, created_at: ms(10) - 86400000 * 300, updated_at: ms(10) }];
  const pship = (n, d) => ({ key: `part_${n}`, partner_key: `partner_${n}`, email: `partner${n}@example.org`, first_name: `Pat${n}`, last_name: 'Lee', group: { key: 'group_default', name: 'Default', slug: 'default' }, tags: n === 1 ? ['top'] : [], fields: { website: `https://p${n}.example.org` }, joined_at: ms(d), archived: false, created_at: ms(d), updated_at: ms(d) });
  const partnerships = [pship(1, 1), pship(2, 5), pship(3, 9)];
  const customers = [{ key: 'cus_1', customer_key: 'acct-881', name: 'Globex', email: 'billing@globex.example', partnership_key: 'part_1', partner_key: 'partner_1', provider_key: 'cus_stripe_1', test: false, meta: { plan: 'pro' }, created_at: ms(12), updated_at: ms(12) }];
  const tx = (n, d, cents) => ({ key: `txn_${n}`, amount: cents, amount_usd: cents, currency: 'USD', customer: { key: 'cus_1', customer_key: 'acct-881', partnership_key: 'part_1' }, category_key: 'subscription', product_key: 'pro-monthly', extension: null, created_at: ms(d), updated_at: ms(d) });
  const transactions = [tx(1, 12, 9900), tx(2, 19, 9900)];
  const rewards = [{ key: 'rwd_1', amount: 1980, currency: 'USD', description: '20% of first payment', reward_status: 'approved', partnership_key: 'part_1', customer_key: 'acct-881', transaction_key: 'txn_1', invoice_key: null, trigger: { key: 'trig_1', name: 'Recurring commission' }, created_at: ms(12), updated_at: ms(13) }];
  const deals = [{ key: 'deal_1', name: 'Initech rollout', amount: 24000, currency: 'USD', account_name: 'Initech', contact_first_name: 'Bill', contact_last_name: 'Lumbergh', external_key: 'crm-77', partner_key: 'partner_2', stage: { key: 'stage_open', name: 'Open' }, team: null, created_at: ms(15), updated_at: ms(20) }];
  const list = (items, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 2);
    const after = req.query.get('starting_after');
    const rest = after ? items.slice(items.findIndex((x) => x.key === after) + 1) : items;
    return { json: { data: { items: rest.slice(0, limit), has_more: rest.length > limit }, message: 'Request successful', status: 200 } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${PK}:${SK}`).toString('base64')}`) return { status: 401, json: { message: 'Invalid API key', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded', status: 429 } };
    const lists = { '/api/v2/partnerships': partnerships, '/api/v2/customers': customers, '/api/v2/transactions': transactions, '/api/v2/rewards': rewards, '/api/v2/deals': deals, '/api/v2/groups': groups };
    if (lists[req.path]) return list(lists[req.path], req);
    return { status: 404, json: { message: 'Not found', status: 404 } };
  };
  const advance = () => {
    transactions.push(tx(3, 26, 19900));
    rewards[0] = { ...rewards[0], reward_status: 'paid', updated_at: ms(26) };
  };
  return { handler, pk: PK, sk: SK, advance };
};

module.exports = { createPartnerstackApi, ORIGIN };
