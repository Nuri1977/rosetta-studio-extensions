'use strict';
// Recorded Little Green Light API (v1) for the tests, written by hand in the
// shape of its API documentation (api.littlegreenlight.com/api-docs); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer API key on api.littlegreenlight.com/api/v1. Lists take offset and
// limit (25 here) and answer { api_version, items_count, total_items, offset,
// limit, next_item, next_link (null on the last page), items }. One 429.

const ORIGIN = 'https://api.littlegreenlight.com';
const KEY = 'lgl_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createLittleGreenLightApi = () => {
  let calls = 0;
  const ref = (id, name) => ({ id, name });
  const data = { constituents: [], gifts: [],
    funds: [1, 2].map((k) => ({ id: k, name: `Fund ${k}`, code: `F${k}`, description: null, financial_goal: 1000, start_date: '2026-01-01', end_date: null })),
    campaigns: [{ id: 1, name: 'Annual', code: 'ANN', description: null, goal: 20000 }],
    appeals: [1, 2].map((k) => ({ id: k, name: `Appeal ${k}`, code: `A${k}`, description: null, campaign_id: 1, date: '2026-02-01', goal: 500 })),
    events: [{ id: 1, name: 'Walkathon', code: 'WALK', description: null, start_date: '2026-05-01', end_date: '2026-05-01', goal: 3000 }],
  };
  const addPerson = (k) => data.constituents.push({ id: 100 + k, external_constituent_id: null, is_org: k === 0, first_name: 'Lee', middle_name: null, last_name: `Park ${k}`, org_name: k === 0 ? 'Park Foundation' : null, full_name: `Lee Park ${k}`, sort_name: `Park ${k}, Lee`, addressee: `Lee Park ${k}`, salutation: 'Lee', annual_report_name: `Lee Park ${k}`, constituent_contact_type: { id: 1, name: 'Primary' }, birthday: null, gender: null, is_deceased: false, deceased_date: null, date_added: '2026-01-01', email_addresses: [{ id: k, address: `lee${k}@park.example`, is_preferred: true }], phone_numbers: [], street_addresses: [], created_at: iso(T0), updated_at: iso(T0) });
  for (let k = 0; k < 60; k += 1) addPerson(k);
  for (let k = 0; k < 30; k += 1) data.gifts.push({ id: 900 + k, external_id: null, constituent_id: 100 + k, gift_type_id: 1, gift_type_name: 'Gift', received_amount: '50.0', deductible_amount: '50.0', received_date: '2026-01-10', deposit_date: '2026-01-12', payment_type: { id: 2, name: 'Check' }, check_number: `${k}`, campaign: ref(1, 'Annual'), fund: ref(k % 2 + 1, `Fund ${k % 2 + 1}`), appeal: k % 3 ? ref(1, 'Appeal 1') : null, event: null, note: null, created_at: iso(T0), updated_at: iso(T0) });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const name = req.path.replace('/api/v1/', '');
    const rows = data[name];
    if (!rows) return { status: 404, json: { error: 'Not found' } };
    const limit = Math.min(Number(req.query.get('limit') || 25), 25);
    const offset = Number(req.query.get('offset') || 0);
    const items = rows.slice(offset, offset + limit);
    const next = offset + limit < rows.length ? offset + limit : null;
    return { json: { api_version: '1.0', items_count: items.length, total_items: rows.length, offset, limit, next_item: next, next_link: next === null ? null : `${ORIGIN}/api/v1/${name}?limit=${limit}&offset=${next}`, items } };
  };
  return { key: KEY, handler, advance: () => { addPerson(60); data.constituents[1].last_name = 'Renamed'; } };
};

module.exports = { createLittleGreenLightApi, ORIGIN };
