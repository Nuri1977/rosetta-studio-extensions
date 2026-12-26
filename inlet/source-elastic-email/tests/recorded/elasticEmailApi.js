'use strict';
// Recorded Elastic Email API v4 for the tests, written by hand in the shape of
// Elastic Email's API v4 reference (elasticemail.com/developers/api-documentation/rest-api);
// NOT captured from a real account. Every name and number in it is made up.
//
// API key (X-ElasticEmail-ApiKey header) on https://api.elasticemail.com/v4.
// Lists take limit and offset and answer a bare JSON array; fields are
// PascalCase. Errors are { Error }; one 429.

const ORIGIN = 'https://api.elasticemail.com';
const KEY = 'RECORDEDELASTICEMAILKEY';

const createElasticEmailApi = () => {
  let calls = 0;
  const lists = {
    contacts: [],
    lists: [{ ListName: 'Newsletter', PublicListID: '3c1b5e3a-0000-4000-8000-000000000001', AllowUnsubscribe: true, DateAdded: '2026-01-02T10:00:00' }, { ListName: 'Customers', PublicListID: '3c1b5e3a-0000-4000-8000-000000000002', AllowUnsubscribe: false, DateAdded: '2026-01-03T10:00:00' }],
    campaigns: [{ Name: 'January news', Status: 'Completed', Recipients: { ListNames: ['Newsletter'], SegmentNames: [] }, Content: [{ From: 'news@example.com', Subject: 'Hello January', TemplateName: 'news' }], Options: { TrackOpens: true, TrackClicks: true } }],
    templates: [{ Name: 'news', Subject: 'Hello {firstname}', TemplateType: 'RawHTML', TemplateScope: 'Personal', DateAdded: '2026-01-01T10:00:00', Body: [{ ContentType: 'HTML', Content: '<p>Hi</p>' }] }],
    suppressions: [{ Email: 'bounced@example.com', ErrorCode: '5.1.1', DateUpdated: '2026-01-04T10:00:00' }],
  };
  const add = (k) => lists.contacts.push({ Email: `person${k}@example.com`, Status: k % 10 ? 'Active' : 'Unsubscribed', FirstName: 'Sam', LastName: `Doe ${k}`, Source: 'ManualInput', DateAdded: '2026-01-05T10:00:00', DateUpdated: '2026-01-05T10:00:00', StatusChangeDate: null, CustomFields: { city: 'Lisbon' }, Consent: { ConsentIP: null }, Activity: { TotalSent: 3, TotalOpened: 1 } });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers['x-elasticemail-apikey'] !== KEY) return { status: 401, json: { Error: 'Access denied' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Error: 'Too many requests' } };
    const name = req.path.replace('/v4/', '');
    const list = lists[name];
    if (!list) return { status: 404, json: { Error: 'Not found' } };
    if (name === 'templates' && !req.query.get('scopeType')) return { status: 400, json: { Error: 'scopeType is required' } };
    const limit = Number(req.query.get('limit') || 100);
    const offset = Number(req.query.get('offset') || 0);
    return { json: list.slice(offset, offset + limit) };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createElasticEmailApi, ORIGIN };
