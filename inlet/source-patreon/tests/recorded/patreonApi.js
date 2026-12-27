'use strict';
// Recorded Patreon API v2 for the tests, written by hand in the shape of
// Patreon's API documentation (JSON:API); NOT captured from a real creator.
// Every member in it is made up.
//
// Authorization: Bearer <creator token>. Fields come only when asked for with
// fields[type]; lists take page[count] and page[cursor] and give the next page
// in links.next; included tiers sit in "included".

const ORIGIN = 'https://www.patreon.com';
const TOKEN = 'patreon_recorded_token';
const T0 = Date.parse('2026-06-01T00:00:00Z');
const at = (d) => new Date(T0 + d * 86400000).toISOString().replace('.000Z', '+00:00');

const createPatreonApi = () => {
  let calls = 0;
  const fieldsAsked = [];
  const pick = (attrs, fields) => (fields ? Object.fromEntries(fields.split(',').filter((f) => f in attrs).map((f) => [f, attrs[f]])) : {});
  const campaigns = [{ type: 'campaign', id: '4100', attributes: { creation_name: 'indie games', summary: 'Making games', one_liner: null, pay_per_name: 'month', patron_count: 412, paid_member_count: 380, is_monthly: true, is_nsfw: false, published_at: at(0), created_at: at(-10), url: 'https://www.patreon.com/acmegames', vanity: 'acmegames' } }];
  const tiers = [[1, 'Supporter', 300], [2, 'Backer', 800], [3, 'Patron', 2500]].map(([k, title, amount]) => ({ type: 'tier', id: String(9000 + k), attributes: { title, description: `<p>${title}</p>`, amount_cents: amount, patron_count: 100 * k, remaining: null, user_limit: null, published: true, published_at: at(1), created_at: at(1), edited_at: at(2), requires_shipping: false, discord_role_ids: [] } }));
  const member = (k, status = 'active_patron') => ({ type: 'member', id: `m-${String(k).padStart(4, '0')}`, attributes: { full_name: `Fan ${k}`, email: `fan${k}@example.com`, patron_status: status, is_follower: false, last_charge_date: at(k % 30), last_charge_status: status === 'declined_patron' ? 'Declined' : 'Paid', lifetime_support_cents: 300 * (k % 12 + 1), campaign_lifetime_support_cents: 300 * (k % 12 + 1), currently_entitled_amount_cents: status === 'active_patron' ? [300, 800, 2500][k % 3] : 0, will_pay_amount_cents: 300, pledge_relationship_start: at(k % 100), pledge_cadence: 1, next_charge_date: at(200), note: '' }, relationships: { currently_entitled_tiers: { data: status === 'active_patron' ? [{ id: String(9001 + (k % 3)), type: 'tier' }] : [] } } });
  const members = Array.from({ length: 1100 }, (_, i) => member(i + 1));
  const posts = Array.from({ length: 30 }, (_, i) => ({ type: 'post', id: String(70000 + i), attributes: { title: `Devlog ${i + 1}`, url: `/posts/devlog-${i + 1}`, is_public: i % 2 === 0, is_paid: false, published_at: at(i * 5), embed_url: null, app_id: null, app_status: null } }));
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ code: 1, code_name: 'Unauthorized', detail: 'The server could not verify that you are authorized to access the URL requested.', status: '401', title: 'Unauthorized' }] } };
    calls += 1;
    if (calls === 4) return { status: 503, headers: { 'retry-after': '1' }, json: { errors: [{ status: '503', detail: 'Service unavailable' }] } };
    const list = (rows, type) => {
      const fields = req.query.get(`fields[${type}]`); fieldsAsked.push(fields);
      const per = Number(req.query.get('page[count]') || 20);
      const from = Number(req.query.get('page[cursor]') || 0);
      const data = rows.slice(from, from + per).map((r) => ({ ...r, attributes: pick(r.attributes, fields) }));
      const out = { data, meta: { pagination: { total: rows.length, cursors: { next: null } } } };
      if (from + per < rows.length) { const q = new URLSearchParams(req.query); q.set('page[cursor]', String(from + per)); out.meta.pagination.cursors.next = String(from + per); out.links = { next: `${ORIGIN}${req.path}?${q}` }; }
      return { json: out };
    };
    switch (req.path) {
      case '/api/oauth2/v2/identity': return { json: { data: { type: 'user', id: '1', attributes: { full_name: 'Acme Games' } } } };
      case '/api/oauth2/v2/campaigns': return list(campaigns, 'campaign');
      case '/api/oauth2/v2/campaigns/4100': return { json: { data: { type: 'campaign', id: '4100', attributes: {} }, included: tiers.map((t) => ({ ...t, attributes: pick(t.attributes, req.query.get('fields[tier]')) })) } };
      case '/api/oauth2/v2/campaigns/4100/members': return list(members, 'member');
      case '/api/oauth2/v2/campaigns/4100/posts': return list(posts, 'post');
      default: return { status: 404, json: { errors: [{ status: '404', detail: 'Not found' }] } };
    }
  };
  const advance = () => { members[6] = member(7, 'declined_patron'); members.push(member(1101)); tiers[2].attributes.patron_count = 301; };
  return { handler, token: TOKEN, advance, fieldsAsked };
};

module.exports = { createPatreonApi, ORIGIN };
