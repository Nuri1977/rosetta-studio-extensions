'use strict';
// Recorded Outseta REST API for the tests, written by hand in the shape of
// Outseta's API documentation (documenter.getpostman.com/view/3613332/outseta-rest-api-v1);
// NOT captured from a real account. Every name and number in it is made up.
//
// API key and secret (Authorization: Outseta <key>:<secret>) on
// https://<subdomain>.outseta.com/api/v1. Lists take limit and offset and answer
// { metadata: { limit, offset, total }, items }; fields are PascalCase. Errors
// are { ErrorMessage }; one 429.

const ORIGIN = 'https://acme.outseta.com';
const KEY = 'recorded_key';
const SECRET = 'recorded_secret';

const createOutsetaApi = () => {
  let calls = 0;
  const plan = { Uid: 'wQXrBxWK', Name: 'Pro', Description: 'Everything', IsActive: true, MonthlyRate: 49, QuarterlyRate: 0, AnnualRate: 490, SetupFee: 0, TrialPeriodDays: 14, Created: '2026-01-01T10:00:00', Updated: '2026-01-01T10:00:00' };
  const lists = {
    'crm/people': [],
    'crm/accounts': [
      { Uid: 'L9nqYEmZ', Name: 'Acme Inc', AccountStage: 3, AccountStageLabel: 'Subscribing', IsDemo: false, CurrentSubscription: { Uid: 'dQGxEz94', Plan: { Uid: 'wQXrBxWK' } }, Created: '2026-01-02T10:00:00', Updated: '2026-01-02T10:00:00' },
      { Uid: 'Jy9gPdmM', Name: 'Demo Co', AccountStage: 2, AccountStageLabel: 'Trialing', IsDemo: true, CurrentSubscription: null, Created: '2026-01-03T10:00:00', Updated: '2026-01-03T10:00:00' },
    ],
    'crm/deals': [{ Uid: 'yW1kRBmB', Name: 'Acme upgrade', Amount: 1200, DueDate: '2026-02-01T00:00:00', DealPipelineStage: { Uid: 'x1', Name: 'Proposal' }, Account: { Uid: 'L9nqYEmZ' }, Created: '2026-01-04T10:00:00', Updated: '2026-01-04T10:00:00' }],
    'billing/plans': [plan],
  };
  const add = (k) => lists['crm/people'].push({ Uid: `p${String(k).padStart(7, '0')}`, Email: `person${k}@example.com`, FirstName: 'Pat', LastName: `Lee ${k}`, Title: null, Timezone: 'UTC', Language: 'en', PhoneMobile: '', PhoneWork: '', Account: k % 2 ? { Uid: 'L9nqYEmZ', Name: 'Acme Inc' } : null, Created: '2026-01-05T10:00:00', Updated: '2026-01-05T10:00:00' });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Outseta ${KEY}:${SECRET}`) return { status: 401, json: { ErrorMessage: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ErrorMessage: 'Too many requests' } };
    const list = lists[req.path.replace('/api/v1/', '')];
    if (!list) return { status: 404, json: { ErrorMessage: 'Not found' } };
    const limit = Number(req.query.get('limit') || 100);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { metadata: { limit, offset, total: list.length }, items: list.slice(offset, offset + limit) } };
  };
  return { key: KEY, secret: SECRET, handler, advance: () => add(215) };
};

module.exports = { createOutsetaApi, ORIGIN };
