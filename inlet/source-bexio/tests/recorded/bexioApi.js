'use strict';
// Recorded Bexio API for the tests, written by hand in the shape of Bexio's API
// reference (docs.bexio.com); NOT captured from a real company. Every name and
// number in it is made up.
//
// Personal access token (Authorization: Bearer <token>) on https://api.bexio.com.
// Lists take limit (up to 2000) and offset and answer a bare JSON array; times
// are local to the company, with no zone, and amounts are text. Errors are
// { error_code, message }; one 429.

const ORIGIN = 'https://api.bexio.com';
const TOKEN = 'recorded_bexio_token';

const createBexioApi = () => {
  let calls = 0;
  const doc = (id, nr) => ({ id, document_nr: nr, title: null, contact_id: 1, contact_sub_id: null, user_id: 1, kb_item_status_id: 7, currency_id: 1, mwst_type: 0, mwst_is_net: true, total: '107.700000', total_net: '100.000000', total_gross: '107.700000', total_taxes: '7.7000', is_valid_from: '2026-01-05', updated_at: '2026-01-05 10:00:00' });
  const lists = {
    contact: [
      { id: 1, nr: '1', contact_type_id: 1, name_1: 'Muster AG', name_2: null, salutation_id: null, address: 'Bahnhofstrasse 1', postcode: '8001', city: 'Zürich', country_id: 1, mail: 'info@example.ch', mail_second: '', phone_fixed: '+41 44 000 00 00', phone_mobile: '', url: '', contact_group_ids: '1,2', user_id: 1, owner_id: 1, updated_at: '2026-01-02 10:00:00' },
      { id: 2, nr: '2', contact_type_id: 2, name_1: 'Meier', name_2: 'Anna', salutation_id: 2, city: 'Bern', country_id: 1, user_id: 1, owner_id: 1, updated_at: '2026-01-03 10:00:00' },
    ],
    kb_invoice: [],
    kb_order: [doc(1, 'AU-00001')],
    kb_offer: [{ ...doc(1, 'AN-00001'), is_valid_until: '2026-02-05' }, { ...doc(2, 'AN-00002'), is_valid_until: '2026-02-06' }],
    article: [{ id: 1, user_id: 1, article_type_id: 2, contact_id: null, intern_code: 'SRV-1', intern_name: 'Beratung', intern_description: null, purchase_price: null, sale_price: '150.00', currency_id: 1, unit_id: 2, is_stock: false, stock_nr: 0 }],
  };
  const add = (k) => lists.kb_invoice.push({ ...doc(k + 1, `RE-${String(k + 1).padStart(5, '0')}`), is_valid_to: '2026-02-04' });
  for (let k = 0; k < 1050; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error_code: 401, message: 'The provided access token is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_code: 429, message: 'Too Many Requests' } };
    const list = lists[req.path.replace('/2.0/', '')];
    if (!list) return { status: 404, json: { error_code: 404, message: 'Not Found' } };
    const limit = Math.min(Number(req.query.get('limit') || 500), 2000);
    const offset = Number(req.query.get('offset') || 0);
    return { json: list.slice(offset, offset + limit) };
  };
  return { token: TOKEN, handler, advance: () => add(1050) };
};

module.exports = { createBexioApi, ORIGIN };
