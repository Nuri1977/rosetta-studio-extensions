'use strict';
// Recorded Open Charge Map answers for the tests, written by hand in the
// shape of the Open Charge Map API v3 documentation (openchargemap.org/site/
// develop/api); NOT captured from the real service. Every station in it is
// made up.
//
// /v3/poi is a list of stations; countrycode, operatorid, modifiedsince,
// greaterthanid and maxresults narrow it. /v3/referencedata is one object of
// lists (Operators, ConnectionTypes, StatusTypes and more). Without a key it
// is a 403 with a short text.

const ORIGIN = 'https://api.openchargemap.io';
const KEY = 'ocm-sample-key';

const createOpenChargeMapApi = (now) => {
  const stations = [];
  const add = (k, cc, when) => stations.push({
    ID: 100000 + k, UUID: `5d4c3b2a-0000-4000-8000-${String(k).padStart(12, '0')}`, DataProviderID: 1, OperatorID: k % 3 ? 3534 : 23, UsageTypeID: k % 2 ? 1 : 4, UsageCost: k % 4 ? null : '0.30 EUR/kWh', NumberOfPoints: (k % 3) + 1, GeneralComments: null, StatusTypeID: 50, SubmissionStatusTypeID: 200, DataQualityLevel: 1, IsRecentlyVerified: k % 5 === 0,
    AddressInfo: { ID: 200000 + k, Title: `Sample Charger ${k}`, AddressLine1: `Sample Street ${k}`, Town: cc === 'MK' ? 'Skopje' : 'Tirana', StateOrProvince: null, Postcode: cc === 'MK' ? '1000' : '1001', CountryID: cc === 'MK' ? 124 : 2, Latitude: 41.99 + k / 1000, Longitude: 21.43 + k / 1000, AccessComments: k === 2 ? 'Open 24/7' : null },
    Connections: Array.from({ length: (k % 3) + 1 }, (_, i) => ({ ID: 300000 + k * 10 + i, ConnectionTypeID: i ? 33 : 25, StatusTypeID: 50, LevelID: i ? 3 : 2, Amps: i ? 125 : 32, Voltage: i ? 400 : 230, PowerKW: i ? 50 : 22, CurrentTypeID: i ? 30 : 20, Quantity: 1, Comments: null })),
    DateCreated: '2023-04-01T10:00:00Z', DateLastVerified: '2025-02-01T10:00:00Z', DateLastStatusUpdate: when, cc,
  });
  for (let k = 1; k <= 1400; k += 1) add(k, k % 7 ? 'MK' : 'AL', new Date(now - (1500 - k) * 3600000).toISOString().replace('.000', ''));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, text: 'You must specify an API key' };
    if (req.path === '/v3/referencedata') return { json: { Operators: [{ ID: 23, Title: 'Sample Grid', WebsiteURL: 'https://grid.example', PhonePrimaryContact: null, IsPrivateIndividual: false, IsRestrictedEdit: false }, { ID: 3534, Title: 'Sample Charge MK', WebsiteURL: null, PhonePrimaryContact: '+389 2 000 000', IsPrivateIndividual: false, IsRestrictedEdit: true }], ConnectionTypes: [{ ID: 25, Title: 'Type 2 (Socket Only)', FormalName: 'IEC 62196-2 Type 2', IsDiscontinued: false, IsObsolete: false }, { ID: 33, Title: 'CCS (Type 2)', FormalName: 'IEC 62196-3 Configuration FF', IsDiscontinued: false, IsObsolete: false }], StatusTypes: [{ ID: 50, Title: 'Operational', IsOperational: true, IsUserSelectable: true }, { ID: 100, Title: 'Not Operational', IsOperational: false, IsUserSelectable: true }], CurrentTypes: [], Countries: [], DataProviders: [], UsageTypes: [] } };
    if (req.path !== '/v3/poi') return { status: 404, text: 'Not found' };
    const q = req.query;
    const cc = (q.get('countrycode') || '').split(',').filter(Boolean);
    const ops = (q.get('operatorid') || '').split(',').filter(Boolean).map(Number);
    const since = q.get('modifiedsince') ? Date.parse(`${q.get('modifiedsince')}Z`) : null;
    const after = Number(q.get('greaterthanid') || 0);
    const max = Number(q.get('maxresults') || 100);
    const list = stations.filter((s) => (!cc.length || cc.includes(s.cc)) && (!ops.length || ops.includes(s.OperatorID)) && (since === null || Date.parse(s.DateLastStatusUpdate) >= since) && s.ID > after)
      .sort((a, b) => a.ID - b.ID).slice(0, max).map(({ cc: x, ...s }) => s); // eslint-disable-line no-unused-vars
    return { json: list };
  };
  const advance = () => { stations[4].DateLastStatusUpdate = new Date(now).toISOString().replace('.000', ''); stations[4].StatusTypeID = 100; add(1401, 'MK', new Date(now).toISOString().replace('.000', '')); };
  return { handler, advance };
};

module.exports = { createOpenChargeMapApi, ORIGIN, KEY };
