'use strict';
// Recorded Open States answers for the tests, written by hand in the shape of
// the Open States API v3 documentation (v3.openstates.org/docs); NOT captured
// from the real service. Every legislator and bill in it is made up.
//
// Lists are { results: [...], pagination: { per_page, page, max_page,
// total_items } }. The key goes in the X-API-KEY header; a missing or wrong
// one is a 403 { detail }. /bills takes jurisdiction, sort=updated_asc,
// updated_since (YYYY-MM-DDTHH:MM), per_page (at most 20) and
// include=sponsorships.

const ORIGIN = 'https://v3.openstates.org';
const KEY = '0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0';
const DAY = 86400000;

const createOpenStatesApi = (today) => {
  const states = Array.from({ length: 52 }, (_, k) => ({ id: `ocd-jurisdiction/country:us/state:s${k}/government`, name: k === 0 ? 'California' : k === 1 ? 'New York' : `Sample State ${k}`, classification: 'state', division_id: `ocd-division/country:us/state:s${k}`, url: `https://legislature.example.gov/${k}`, latest_bill_update: '2026-12-20T10:00:00+00:00', latest_people_update: '2026-12-01T10:00:00+00:00' }));
  const abbr = { ca: 0, california: 0, ny: 1, 'new york': 1 };
  const people = (j) => Array.from({ length: j === 0 ? 120 : 30 }, (_, k) => ({ id: `ocd-person/sample-${j}-${k}`, name: `Sample Legislator ${j}-${k}`, party: k % 2 ? 'Democratic' : 'Republican', current_role: { title: k % 3 ? 'Assemblymember' : 'Senator', org_classification: k % 3 ? 'lower' : 'upper', district: String(k + 1), division_id: `ocd-division/sample/${k}` }, jurisdiction: { id: states[j].id, name: states[j].name, classification: 'state' }, given_name: 'Sample', family_name: `Legislator ${k}`, image: '', email: `member${k}@legislature.example.gov`, gender: '', birth_date: '', death_date: '', extras: {}, created_at: '2024-01-01T00:00:00+00:00', updated_at: '2026-12-01T00:00:00+00:00', openstates_url: `https://openstates.org/person/sample-${j}-${k}/` }));
  const bills = { 0: [], 1: [] };
  const bill = (j, k, at) => ({ id: `ocd-bill/sample-${j}-${k}`, session: '2025-2026', jurisdiction: { id: states[j].id, name: states[j].name, classification: 'state' }, from_organization: { id: 'ocd-organization/sample', name: 'Assembly', classification: k % 2 ? 'lower' : 'upper' }, identifier: `AB ${k}`, title: `A sample bill ${k}`, classification: ['bill'], subject: k % 3 ? ['Education'] : [], extras: {}, created_at: '2025-01-05T00:00:00+00:00', updated_at: new Date(at).toISOString().replace('.000Z', '+00:00'), openstates_url: `https://openstates.org/sample/bills/${k}/`, first_action_date: '2025-01-05', latest_action_date: '2026-12-01', latest_action_description: 'Read second time', latest_passage_date: null, sponsorships: [{ id: `s${k}a`, name: `Sample Legislator ${j}-${k % 30}`, entity_type: 'person', primary: true, classification: 'primary', person: { id: `ocd-person/sample-${j}-${k % 30}` } }, ...(k % 4 ? [] : [{ id: `s${k}b`, name: 'Sample Cosponsor', entity_type: 'person', primary: false, classification: 'cosponsor', person: null }])] });
  for (let k = 0; k < 45; k += 1) bills[0].push(bill(0, k, today - (60 - k) * DAY));
  for (let k = 0; k < 25; k += 1) bills[1].push(bill(1, k, today - (40 - k) * DAY));
  const list = (req, items, max) => {
    const size = Math.min(Number(req.query.get('per_page') || 10), max); const page = Number(req.query.get('page') || 1);
    return { json: { results: items.slice((page - 1) * size, page * size), pagination: { per_page: size, page, max_page: Math.max(1, Math.ceil(items.length / size)), total_items: items.length } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { detail: 'Must provide API Key as ?apikey or X-API-KEY header.' } };
    if (req.path === '/jurisdictions') return list(req, states, 52);
    const j = abbr[(req.query.get('jurisdiction') || '').toLowerCase()];
    if (j === undefined) return { status: 404, json: { detail: 'No such jurisdiction.' } };
    if (req.path === '/people') return list(req, people(j), 50);
    if (req.path !== '/bills') return { status: 404, json: { detail: 'Not Found' } };
    if (req.query.get('sort') !== 'updated_asc') return { status: 400, json: { detail: 'test expects updated_asc' } };
    const since = req.query.get('updated_since');
    let items = bills[j].filter((b) => !since || b.updated_at.slice(0, 16) >= since);
    items = items.sort((a, b) => (a.updated_at < b.updated_at ? -1 : 1));
    if (req.query.get('include') !== 'sponsorships') items = items.map(({ sponsorships, ...b }) => b);
    return list(req, items, 20);
  };
  const advance = () => { bills[0][3] = bill(0, 3, Date.now()); bills[1].push(bill(1, 25, Date.now())); };
  return { handler, advance };
};

module.exports = { createOpenStatesApi, ORIGIN, KEY };
