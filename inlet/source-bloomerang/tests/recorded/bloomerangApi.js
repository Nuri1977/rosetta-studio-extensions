'use strict';
// Recorded Bloomerang REST API (v2) for the tests, written by hand in the
// shape of Bloomerang's API documentation (bloomerang.co/product/integrations-data-management/api/rest-api/);
// NOT captured from a real database. Every name in it is made up.
//
// X-API-KEY header on api.bloomerang.co/v2. Lists take skip and take (at
// most 50) and answer { Total, TotalFiltered, Start, ResultCount, Results }.
// Constituents and interactions take lastModified, transactions minDate.
// Errors are { Message }; one 429 on the way.

const ORIGIN = 'https://api.bloomerang.co';
const KEY = 'bloomerang_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const audit = (t) => ({ CreatedDate: iso(T0), CreatedName: 'Ana', LastModifiedDate: iso(t), LastModifiedName: 'Ana' });

const createBloomerangApi = () => {
  let calls = 0;
  const data = { constituents: [], transactions: [], interactions: [],
    funds: [1, 2].map((k) => ({ Id: 10 + k, Name: `Fund ${k}`, IsActive: true, Notes: '', AuditTrail: audit(T0) })),
    campaigns: [{ Id: 21, Name: 'Year end', Goal: 50000, StartDate: '2026-01-01', EndDate: '2026-12-31', IsActive: true, Notes: null, AuditTrail: audit(T0) }],
    appeals: [1, 2, 3].map((k) => ({ Id: 30 + k, Name: `Appeal ${k}`, IsActive: k < 3, Notes: null, AuditTrail: audit(T0) })),
  };
  const addPerson = (k, t = T0 + k * H) => data.constituents.push({ Id: 1000 + k, AccountNumber: 500 + k, Type: k % 10 ? 'Individual' : 'Organization', Status: 'Active', FirstName: 'Pat', LastName: `Doe ${k}`, FullName: `Pat Doe ${k}`, InformalName: 'Pat', FormalName: `Mx. Doe ${k}`, EnvelopeName: `Pat Doe ${k}`, RecognitionName: `Pat Doe ${k}`, JobTitle: null, Employer: null, Website: null, Gender: 'Unknown', Birthdate: k === 1 ? '1980-05-06' : null, IsInHousehold: false, IsHeadOfHousehold: false, HouseholdId: null, PrimaryEmail: { Id: k, Type: 'Home', Value: `pat${k}@doe.example`, IsPrimary: true }, PrimaryPhone: { Id: k, Type: 'Home', Number: '555-0100', IsPrimary: true }, PrimaryAddress: { Id: k, Type: 'Home', Street: '1 Main St', City: 'Springfield', State: 'IL', PostalCode: '62701', CountryCode: 'US', IsPrimary: true }, EngagementScore: 'Medium', CustomValues: [], AuditTrail: audit(t) });
  for (let k = 0; k < 120; k += 1) addPerson(k);
  for (let k = 0; k < 75; k += 1) data.transactions.push({ Id: 5000 + k, TransactionNumber: 70 + k, AccountId: 1000 + (k % 120), Date: new Date(T0 + k * 86400000).toISOString().slice(0, 10), Amount: 25, NonDeductibleAmount: 0, Method: k % 2 ? 'Check' : 'CreditCard', CheckNumber: k % 2 ? `${k}` : null, CheckDate: null, CreditCardType: k % 2 ? null : 'Visa', CreditCardLastFourDigits: k % 2 ? null : '4242', InKindDescription: null, InKindType: null, InKindMarketValue: null, IntegrationUrl: null, IsRefunded: false, RefundIds: [], Designations: [{ Id: 9000 + k, Amount: 25, FundId: 11, CampaignId: 21, Type: 'Donation' }], AuditTrail: audit(T0) });
  for (let k = 0; k < 4; k += 1) data.interactions.push({ Id: 800 + k, AccountId: 1000, Date: '2026-01-02', Note: 'Thank you call', Channel: 'Phone', Purpose: 'Thank You', Subject: 'Thanks', IsInbound: false, AuditTrail: audit(T0 + k * H) });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { Message: 'Invalid API key.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests' } };
    const name = req.path.replace('/v2/', '');
    let rows = data[name];
    if (!rows) return { status: 404, json: { Message: 'Not found' } };
    const lm = req.query.get('lastModified');
    if (lm) rows = rows.filter((r) => r.AuditTrail.LastModifiedDate >= lm);
    const md = req.query.get('minDate');
    if (md) rows = rows.filter((r) => r.Date >= md);
    const skip = Number(req.query.get('skip') || 0);
    const take = Math.min(Number(req.query.get('take') || 50), 50);
    const out = rows.slice(skip, skip + take);
    return { json: { Total: data[name].length, TotalFiltered: rows.length, Start: skip, ResultCount: out.length, Results: out } };
  };
  return { key: KEY, handler, advance: () => { addPerson(120, Date.UTC(2026, 1, 1)); data.constituents[0].LastName = 'Renamed'; data.constituents[0].AuditTrail = audit(Date.UTC(2026, 1, 1)); } };
};

module.exports = { createBloomerangApi, ORIGIN };
