'use strict';
// Recorded Affinity API for the tests, written by hand in the shape of
// Affinity's API documentation (api-docs.affinity.co, v1); NOT captured from a
// real account. Every name in it is made up.
//
// HTTP basic sign-in with an empty user name and the API key as password.
// Lists of people, organizations, opportunities, notes and list entries answer
// { <name>: [...], next_page_token } and take page_size (at most 500) and
// page_token; /lists answers a plain array. Too many calls answer 429.

const ORIGIN = 'https://api.affinity.co';
const KEY = 'affinity_recorded_key';
const AUTH = `Basic ${Buffer.from(`:${KEY}`).toString('base64')}`;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const T0 = Date.UTC(2026, 0, 1);

const createAffinityApi = () => {
  let calls = 0;
  const data = { persons: [], organizations: [], opportunities: [], notes: [] };
  const entries = { 11: [], 12: [] };
  const lists = [11, 12].map((id, k) => ({ id, type: k ? 8 : 0, name: k ? 'Deals' : 'Founders', public: true, owner_id: 50, list_size: 0 }));
  const addPerson = (k) => data.persons.push({ id: 1000 + k, type: 0, first_name: 'Person', last_name: `${k}`, primary_email: `p${k}@example.com`, emails: [`p${k}@example.com`], organization_ids: [500 + (k % 30)] });
  for (let k = 0; k < 1210; k += 1) addPerson(k);
  for (let k = 0; k < 30; k += 1) data.organizations.push({ id: 500 + k, name: `Company ${k}`, domain: `c${k}.example.com`, domains: [`c${k}.example.com`], crunchbase_uuid: null, global: k % 10 === 0 });
  for (let k = 0; k < 5; k += 1) data.opportunities.push({ id: 700 + k, name: `Round ${k}`, person_ids: [1000 + k], organization_ids: [500 + k], list_entries: [{ id: 9000 + k, list_id: 12 }] });
  for (let k = 0; k < 7; k += 1) data.notes.push({ id: 300 + k, creator_id: 50, person_ids: [1000 + k], organization_ids: [], opportunity_ids: [], type: 0, content: `Note ${k}`, is_meeting: k === 2, created_at: iso(T0 + k * 3600000), updated_at: k === 3 ? iso(T0 + 86400000) : null });
  for (let k = 0; k < 40; k += 1) entries[11].push({ id: 8000 + k, list_id: 11, creator_id: 50, entity_id: 1000 + k, entity_type: 0, created_at: iso(T0 + k * 60000), entity: { id: 1000 + k, first_name: 'Person', last_name: `${k}` } });
  for (let k = 0; k < 5; k += 1) entries[12].push({ id: 9000 + k, list_id: 12, creator_id: 50, entity_id: 700 + k, entity_type: 8, created_at: iso(T0 + k * 60000), entity: { id: 700 + k, name: `Round ${k}` } });
  const pageOf = (name, all, query) => {
    const size = Math.min(Number(query.get('page_size') || 100), 500);
    const start = Number(query.get('page_token') ? Buffer.from(query.get('page_token'), 'base64').toString() : 0);
    const next = start + size < all.length ? Buffer.from(String(start + size)).toString('base64') : null;
    return { json: { [name]: all.slice(start, start + size), next_page_token: next } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/auth/whoami') return { json: { tenant: { id: 1, name: 'Example Ventures', subdomain: 'example' }, user: { id: 50, first_name: 'Ada', last_name: 'Lee', email: 'ada@example.com' }, grant: { type: 'api_key', scope: 'external_api', created_at: iso(T0) } } };
    if (req.path === '/lists') return { json: lists.map((l) => ({ ...l, list_size: entries[l.id].length })) };
    const m = req.path.match(/^\/lists\/(\d+)\/list-entries$/);
    if (m) return entries[m[1]] ? pageOf('list_entries', entries[m[1]], req.query) : { status: 404, json: { message: 'Not found' } };
    const name = req.path.slice(1);
    if (!data[name]) return { status: 404, json: { message: 'Not found' } };
    return pageOf(name, data[name], req.query);
  };
  return { key: KEY, handler, advance: () => { addPerson(1210); data.persons[4].last_name = '4, renamed'; } };
};

module.exports = { createAffinityApi, ORIGIN };
