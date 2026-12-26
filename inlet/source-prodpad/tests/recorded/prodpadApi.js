'use strict';
// Recorded ProdPad API for the tests, written by hand in the shape of the
// ProdPad API documentation (help.prodpad.com and its OpenAPI description); NOT
// captured from a real account. Every name and number in it is made up.
//
// API key (Authorization: Bearer <key>) on https://api.prodpad.com/v1. Lists
// take page (from 1) and size, and answer { success, <x>_count, page, size,
// <x>s: [...] }. Errors are { success: false, developer_message, user_message };
// one 429.

const ORIGIN = 'https://api.prodpad.com';
const KEY = 'recorded_prodpad_key';

const createProdpadApi = () => {
  let calls = 0;
  const lists = {
    ideas: [],
    contacts: [
      { id: 'c1a2b3', name: 'Ana Lima', email: 'ana@example.com', job_role: 'Product manager', company: { id: 'co9', name: 'Acme Ltd' }, personas: [], tags: [{ id: 3, tag: 'beta' }], created_at: '2026-01-03 09:00:00', updated_at: '2026-01-03 09:00:00' },
      { id: 'c4d5e6', name: 'Bo Chen', email: 'bo@example.com', personas: [{ id: 2, persona: 'Admin' }], created_at: '2026-01-04 09:00:00', updated_at: '2026-01-04 09:00:00' },
    ],
    companies: [{ id: 'co9', name: 'Acme Ltd', size: '51-200', value: 12000, country: 'GB', tags: [], created_at: '2026-01-02 09:00:00', updated_at: '2026-01-02 09:00:00' }],
  };
  const add = (k) => lists.ideas.push({ id: 1000 + k, project_id: 10 + k, title: `Idea ${k}`, description: '<p>Let users export reports.</p>', state: k % 4 ? 'active' : 'archived', status: { id: 1, status: 'New idea' }, impact: 3, effort: 2, creator: { id: 77, display_name: 'Pat Doe' }, products: [{ id: 5, name: 'Web app' }], personas: [], tags: [], web_url: `https://app.prodpad.com/ideas/${10 + k}`, created_at: '2026-01-05 10:00:00', updated_at: '2026-01-06 10:00:00' });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { success: false, developer_message: 'Unauthorized', user_message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, developer_message: 'Too many requests', user_message: 'Slow down' } };
    const name = req.path.replace('/v1/', '');
    const list = lists[name];
    if (!list) return { status: 404, json: { success: false, developer_message: 'Not found', user_message: 'Not found' } };
    const size = Number(req.query.get('size') || 20);
    const p = Number(req.query.get('page') || 1);
    return { json: { success: true, [`${name.replace(/s$/, '').replace(/ie$/, 'y')}_count`]: list.length, page: p, size, [name]: list.slice((p - 1) * size, p * size) } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createProdpadApi, ORIGIN };
