'use strict';
// Recorded Agile CRM REST API for the tests, written by hand in the shape of
// Agile CRM's REST API documentation (github.com/agilecrm/rest-api); NOT
// captured from a real account. Every name in it is made up.
//
// HTTP Basic auth (e-mail, REST API key) on https://<domain>.agilecrm.com/dev/api.
// Lists are plain arrays; when there are more, the last record carries a
// cursor for the next page (page_size, cursor). Companies are listed by
// POST /contacts/companies/list with a form. A refused key gets a bare 401.

const ORIGIN = 'https://acme.agilecrm.com';
const USER = 'owner@example.com';
const KEY = 'agile_recorded_key';

const createAgileCrmApi = () => {
  let calls = 0;
  const owner = { id: 5001, name: 'Lea Moss', email: USER };
  const prop = (name, value) => ({ type: 'SYSTEM', name, value });
  const contacts = [];
  const addContact = (k) => contacts.push({ id: 6000 + k, type: 'PERSON', created_time: 1767600000 + k, updated_time: 1767700000 + k, lead_score: k % 10, star_value: k % 5, tags: k % 3 ? [] : ['lead'], properties: [prop('first_name', `Ann${k}`), prop('email', `ann${k}@example.com`)], owner });
  for (let k = 0; k < 230; k += 1) addContact(k);
  const companies = [{ id: 7001, type: 'COMPANY', created_time: 1767500000, updated_time: 1767500000, star_value: 0, tags: [], properties: [prop('name', 'Bay Tea Co')], owner }];
  const deals = [{ id: 8001, name: 'Annual plan', expected_value: 1200, probability: 60, milestone: 'Proposal', pipeline_id: 9001, close_date: 1769904000, created_time: 1767600000, updated_time: 1767650000, contact_ids: ['6000'], custom_data: [], owner }];
  const users = [{ id: 5001, name: 'Lea Moss', email: USER, is_admin: true, is_disabled: false, domain: 'acme' }];
  const page = (list, size, cursor) => {
    const start = cursor ? Number(Buffer.from(cursor, 'base64').toString()) : 0;
    const out = list.slice(start, start + size).map((r) => ({ ...r }));
    if (start + size < list.length) out[out.length - 1].cursor = Buffer.from(String(start + size)).toString('base64');
    return { json: out };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${KEY}`).toString('base64')}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    const q = (k) => req.query.get(k);
    if (req.method === 'GET' && req.path === '/dev/api/contacts') return page(contacts, Number(q('page_size') || 20), q('cursor'));
    if (req.method === 'POST' && req.path === '/dev/api/contacts/companies/list') return page(companies, Number(req.body.page_size || 20), req.body.cursor);
    if (req.method === 'GET' && req.path === '/dev/api/opportunity') return page(deals, Number(q('page_size') || 20), q('cursor'));
    if (req.method === 'GET' && req.path === '/dev/api/users') return { json: users };
    return { status: 404, text: 'Not Found' };
  };
  return { user: USER, key: KEY, handler, advance: () => addContact(230) };
};

module.exports = { createAgileCrmApi, ORIGIN };
