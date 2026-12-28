'use strict';
// Recorded Dotdigital answers for the tests, written by hand in the shape of
// Dotdigital's v2 API documentation (developer.dotdigital.com); NOT captured
// from a real account. Every name in it is made up.
//
// Basic auth with an API user. Lists are plain arrays paged with select (up to
// 1000) and skip. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://r2-api.dotdigital.com';
const USER = 'apiuser-1a2b@apiconnector.com';
const PASS = 'dd_recorded_pass';

const createDotdigitalApi = () => {
  let calls = 0;
  const contacts = [];
  for (let k = 1; k <= 2350; k += 1) contacts.push({ id: 50000 + k, email: `person${k}@mail.example`, optInType: k % 5 ? 'Single' : 'Double', emailType: 'Html', status: k % 41 ? 'Subscribed' : 'Unsubscribed', dataFields: [{ key: 'FIRSTNAME', value: `Name ${k}` }] });
  const books = [];
  for (let k = 1; k <= 12; k += 1) books.push({ id: 700 + k, name: `Book ${k}`, visibility: k % 2 ? 'Private' : 'Public', contacts: k * 100 });
  const campaigns = [];
  for (let k = 1; k <= 45; k += 1) campaigns.push({ id: 9000 + k, name: `Newsletter ${k}`, subject: `News ${k}`, fromName: 'Dotty', fromAddress: { id: 1, email: 'news@mail.example' }, htmlContent: '<p>hi</p>', plainTextContent: 'hi', replyAction: 'Webmail', replyToAddress: { id: 0, email: '' }, isSplitTest: k === 3, status: k > 40 ? 'Unsent' : 'Sent' });
  const fields = ['FIRSTNAME', 'LASTNAME', 'FULLNAME', 'GENDER', 'POSTCODE', 'BIRTHDAY'].map((name, k) => ({ name, type: k === 5 ? 'Date' : 'String', visibility: 'Private', defaultValue: null }));
  const page = (rows, q) => {
    const sel = Math.min(Number(q.get('select') || 1000), 1000);
    const skip = Number(q.get('skip') || 0);
    return { json: rows.slice(skip, skip + sel) };
  };
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { message: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v2/account-info') return { json: { id: 4321, properties: [{ name: 'Name', type: 'String', value: 'Ana Shop' }] } };
    if (req.path === '/v2/data-fields') return { json: fields };
    const rows = { '/v2/contacts': contacts, '/v2/address-books': books, '/v2/campaigns': campaigns }[req.path];
    if (rows) return page(rows, req.query);
    return { status: 404, json: { message: 'No HTTP resource was found that matches the request URI.' } };
  };
  const advance = () => {
    contacts.push({ ...contacts[0], id: 60000, email: 'new@mail.example' });
    contacts[0].status = 'Unsubscribed';
    campaigns[44].status = 'Sent';
  };
  return { user: USER, key: PASS, handler, advance };
};

module.exports = { createDotdigitalApi, ORIGIN };
