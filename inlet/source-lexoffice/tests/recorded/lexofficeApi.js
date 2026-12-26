'use strict';
// Recorded Lexoffice API for the tests, written by hand in the shape of the
// Lexoffice Public API documentation (developers.lexoffice.io); NOT captured
// from a real organization. Every name and number in it is made up.
//
// API key (Authorization: Bearer <key>) on https://api.lexoffice.io/v1.
// Lists take page (from 0) and size, and answer a page object { content, first,
// last, totalPages, totalElements, number, size, numberOfElements }. Errors are
// { message }; one 429.

const ORIGIN = 'https://api.lexoffice.io';
const KEY = 'recorded_lexoffice_key';

const createLexofficeApi = () => {
  let calls = 0;
  const lists = {
    contacts: [
      { id: 'e9066f04-8cc7-4616-93f8-ac9ecc8479c8', organizationId: 'aa93e8a8-2aa3-470b-b914-caad8a255dd8', version: 1, roles: { customer: { number: 10001 } }, company: { name: 'Muster GmbH', taxNumber: '12345/12345' }, addresses: { billing: [{ street: 'Hauptstr. 1', zip: '10115', city: 'Berlin', countryCode: 'DE' }] }, emailAddresses: { business: ['info@example.com'] }, note: 'Stammkunde', archived: false },
      { id: '313ac5fe-6cd9-4a8b-a6a5-ac1d0c6bcd6c', organizationId: 'aa93e8a8-2aa3-470b-b914-caad8a255dd8', version: 3, roles: { vendor: { number: 70001 } }, person: { salutation: 'Frau', firstName: 'Inge', lastName: 'Beispiel' }, archived: true },
    ],
    voucherlist: [],
    articles: [{ id: 'eb46d328-e1dd-11ea-8b5e-0242ac120002', organizationId: 'aa93e8a8-2aa3-470b-b914-caad8a255dd8', title: 'Beratung', type: 'SERVICE', articleNumber: 'B-1', unitName: 'Stunde', price: { netPrice: 100, grossPrice: 119, leadingPrice: 'NET', taxRate: 19 }, archived: false, createdDate: '2026-01-02T10:00:00.000+01:00', updatedDate: '2026-01-02T10:00:00.000+01:00', version: 1 }],
  };
  const add = (k) => lists.voucherlist.push({ id: `0b9e4c1a-1f2e-4a3b-9c4d-${String(k).padStart(12, '0')}`, voucherType: k % 2 ? 'purchaseinvoice' : 'salesinvoice', voucherStatus: 'open', voucherNumber: `RE${1000 + k}`, voucherDate: '2026-01-05T00:00:00.000+01:00', createdDate: '2026-01-05T09:00:00.000+01:00', updatedDate: '2026-01-05T09:00:00.000+01:00', dueDate: '2026-01-19T00:00:00.000+01:00', contactId: 'e9066f04-8cc7-4616-93f8-ac9ecc8479c8', contactName: 'Muster GmbH', totalAmount: 119.5, openAmount: 119.5, currency: 'EUR', archived: false });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    if (req.path === '/v1/profile') return { json: { organizationId: 'aa93e8a8-2aa3-470b-b914-caad8a255dd8', companyName: 'Beispiel AG', created: { userName: 'Inge Beispiel' } } };
    const list = lists[req.path.replace('/v1/', '')];
    if (!list) return { status: 404, json: { message: 'Not Found' } };
    if (req.path === '/v1/voucherlist' && (!req.query.get('voucherType') || !req.query.get('voucherStatus'))) return { status: 400, json: { message: 'voucherType and voucherStatus are required' } };
    const size = Number(req.query.get('size') || 25);
    const p = Number(req.query.get('page') || 0);
    const total = Math.max(1, Math.ceil(list.length / size));
    const content = list.slice(p * size, (p + 1) * size);
    return { json: { content, first: p === 0, last: p >= total - 1, totalPages: total, totalElements: list.length, number: p, size, numberOfElements: content.length } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createLexofficeApi, ORIGIN };
