'use strict';
// Recorded easybill REST API for the tests, written by hand in the shape of
// easybill's API documentation (api.easybill.de/rest/v1/doc); NOT captured from
// a real account. Every name, number and address in it is made up.
//
// Authorization: Bearer <key>. Lists are { page, pages, limit, total, items }
// and take page and limit (1000 at most). Errors are { code, message }.

const ORIGIN = 'https://api.easybill.de';
const KEY = 'eb-example-key-0000';
const DAY = 24 * 3600 * 1000;

const createEasybillApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * DAY;
  const ts = (t) => new Date(t).toISOString().replace('T', ' ').slice(0, 19);
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const data = {
    customers: Array.from({ length: 1150 }, (_, k) => ({ id: k + 1, number: String(10000 + k), display_name: `Kunde ${k}`, company_name: `Kunde ${k} GmbH`, salutation: 0, first_name: 'Max', last_name: 'Muster', emails: [`kunde${k}@example.com`], phone_1: '', street: 'Musterweg 1', zip_code: '10115', city: 'Berlin', state: null, country: 'DE', vat_identifier: null, tax_number: null, group_id: k % 2 ? 1 : null, payment_options: 1, note: '', created_at: ts(T0 + k * 60000) })),
    'customer-groups': [{ id: 1, name: 'Stammkunden', number: 'G1', description: '', display_name: 'G1 Stammkunden' }],
    documents: [1, 2, 3].map((id) => ({ id, number: `RE-${id}`, type: id === 3 ? 'OFFER' : 'INVOICE', status: id === 1 ? 'DONE' : null, title: '', customer_id: 1, project_id: null, ref_id: null, cancel_id: null, currency: 'EUR', amount: 11900, amount_net: 10000, paid_amount: id === 1 ? 11900 : 0, is_draft: false, is_archive: false, is_replica: false, due_in_days: 14, external_id: null, items: [{ id: id * 10, description: 'Beratung', quantity: 1, single_price_net: 10000, vat_percent: 19 }], document_date: day(T0 + id * DAY), due_date: day(T0 + (id + 14) * DAY), paid_at: id === 1 ? day(T0 + 5 * DAY) : null, edited_at: ts(T0 + id * DAY), created_at: ts(T0 + id * DAY) })),
    'document-payments': [{ id: 70, document_id: 1, amount: 11900, type: 'BANK_TRANSFER', provider: null, reference: 'RE-1', notice: '', is_overdue_fee: false, payment_at: day(T0 + 5 * DAY) }],
    positions: [{ id: 80, number: 'P-1', type: 'SERVICE', description: 'Beratung', unit: 'Std.', sale_price: 10000, purchase_price: null, vat_percent: 19, group_id: null, archived: false, stock: 'NO', stock_count: 0, note: '' }],
    projects: [{ id: 90, name: 'Website', customer_id: 1, status: 'OPEN', budget_amount: 500000, budget_time: 3000, consumed_amount: 120000, consumed_time: 720, hourly_rate: 10000, login_id: 5, note: '', due_at: day(T0 + 90 * DAY) }],
    tasks: [{ id: 91, name: 'Entwurf', project_id: 90, customer_id: 1, document_id: null, status: 'PROCESSING', status_percent: 50, priority: 'NORMAL', category: 'CALL', description: '', login_id: 5, start_at: ts(T0), end_at: ts(T0 + DAY), finish_at: null, created_at: ts(T0) }],
    'time-trackings': [{ id: 92, project_id: 90, position_id: 80, login_id: 5, description: 'Workshop', note: '', timer_value: 120, hourly_rate: 10000, number: null, date_from_at: ts(T0), date_thru_at: ts(T0 + 7200000), cleared_at: null, created_at: ts(T0) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 401, message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too Many Requests' } };
    const name = req.path.replace(/^\/rest\/v1\//, '');
    if (!data[name]) return { status: 404, json: { code: 404, message: 'Not Found' } };
    const all = data[name];
    const limit = Math.min(Number(req.query.get('limit') || 100), 1000);
    const page = Number(req.query.get('page') || 1);
    return { json: { page, pages: Math.max(1, Math.ceil(all.length / limit)), limit, total: all.length, items: all.slice((page - 1) * limit, page * limit) } };
  };
  const advance = () => { data.documents[1] = { ...data.documents[1], status: 'DONE', paid_amount: 11900 }; data.positions.push({ ...data.positions[0], id: 81, number: 'P-2' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createEasybillApi, ORIGIN };
