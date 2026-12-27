'use strict';
// Recorded Planning Center API for the tests, written by hand in the shape of
// Planning Center's API documentation (JSON:API, version 2); NOT captured from
// a real organization. Every person in it is made up.
//
// Basic sign-in with a personal access token's application ID and secret.
// Lists take per_page (100 at most) and offset, and give the next page as an
// absolute URL in links.next; errors are { errors: [{ status, title, detail }] }.

const ORIGIN = 'https://api.planningcenteronline.com';
const ID = 'pco_app_recorded';
const SECRET = 'pco_secret_recorded';
const T0 = Date.parse('2026-11-01T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString().replace('.000Z', 'Z');

const createPcoApi = () => {
  let calls = 0;
  const since = [];
  const person = (k, status = 'active', upd = k * 10) => ({ type: 'Person', id: String(1000 + k), attributes: { first_name: `First${k}`, last_name: `Last${k}`, given_name: null, nickname: null, name: `First${k} Last${k}`, status, membership: k % 4 ? 'Member' : 'Visitor', child: k % 9 === 0, site_administrator: k === 1, people_permissions: k === 1 ? 'Manager' : null, created_at: at(k), updated_at: at(upd), inactivated_at: status === 'inactive' ? at(upd) : null }, links: { self: `${ORIGIN}/people/v2/people/${1000 + k}` } });
  const people = Array.from({ length: 250 }, (_, i) => person(i + 1));
  const households = [1, 2].map((k) => ({ type: 'Household', id: String(500 + k), attributes: { name: `Last${k} Household`, member_count: 2 + k, primary_contact_name: `First${k} Last${k}`, primary_contact_id: String(1000 + k), created_at: at(k), updated_at: at(k + 5) } }));
  const lists = [{ type: 'List', id: '77', attributes: { name: 'Volunteers', description: 'All volunteers', total_people: 40, status: 'complete', auto_refresh: true, refreshed_at: at(900), created_at: at(1), updated_at: at(900) } }];
  const serviceTypes = [1, 2].map((k) => ({ type: 'ServiceType', id: String(10 + k), attributes: { name: k === 1 ? 'Sunday Morning' : 'Youth Night', frequency: 'Weekly', sequence: k, archived_at: null, created_at: at(k), updated_at: at(k) } }));
  const plan = (st, k) => ({ type: 'Plan', id: String(st * 1000 + k), attributes: { title: `Week ${k}`, series_title: 'Advent', dates: `December ${k}, 2026`, sort_date: at(k * 1440), last_time_at: at(k * 1440 + 90), items_count: 8, planned_people_count: 12, public: true, created_at: at(k), updated_at: at(k) } });
  const plans = { 11: Array.from({ length: 120 }, (_, i) => plan(11, i + 1)), 12: [plan(12, 1)] };
  const events = [{ type: 'Event', id: '9001', attributes: { name: 'Christmas Eve Service', approval_status: 'A', visible_in_church_center: true, percent_approved: 100, percent_rejected: 0, summary: 'Candlelight', created_at: at(1), updated_at: at(2) } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${SECRET}`).toString('base64')}`) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'Unauthorized Request' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too Many Requests', detail: 'Rate limit exceeded' }] } };
    const per = Math.min(Number(req.query.get('per_page') || 25), 100);
    const offset = Number(req.query.get('offset') || 0);
    const page = (rows) => {
      const links = { self: `${ORIGIN}${req.path}` };
      if (offset + per < rows.length) { const q = new URLSearchParams(req.query); q.set('offset', String(offset + per)); links.next = `${ORIGIN}${req.path}?${q}`; }
      return { json: { links, data: rows.slice(offset, offset + per), included: [], meta: { total_count: rows.length, count: Math.min(per, rows.length - offset) } } };
    };
    const m = req.path.match(/^\/services\/v2\/service_types\/(\d+)\/plans$/);
    if (m) return page(plans[m[1]] || []);
    switch (req.path) {
      case '/people/v2': return { json: { data: { type: 'Organization', id: '1', attributes: { name: 'Grace Church', time_zone: 'America/Chicago' } } } };
      case '/people/v2/people': {
        const gte = req.query.get('where[updated_at][gte]'); since.push(gte);
        return page(people.filter((p) => !gte || p.attributes.updated_at >= gte).sort((x, y) => x.attributes.updated_at.localeCompare(y.attributes.updated_at)));
      }
      case '/people/v2/households': return page(households);
      case '/people/v2/lists': return page(lists);
      case '/services/v2/service_types': return page(serviceTypes);
      case '/calendar/v2/events': return page(events);
      default: return { status: 404, json: { errors: [{ status: '404', title: 'Not Found', detail: 'not found' }] } };
    }
  };
  const advance = () => { people[4] = person(5, 'inactive', 3000); people.push(person(251, 'active', 3001)); plans[12].push(plan(12, 2)); };
  return { handler, id: ID, secret: SECRET, advance, since };
};

module.exports = { createPcoApi, ORIGIN };
