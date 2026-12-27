'use strict';
// Recorded Raisely API (v3) for the tests, written by hand in the shape of
// Raisely's API documentation (developers.raisely.com); NOT captured from a
// real organisation. Every name in it is made up.
//
// Bearer secret key on api.raisely.com/v3. Lists take limit, offset, sort and
// order, and answer { data, pagination: { total, totalPages, offset, limit,
// nextUrl (null on the last page), prevUrl } }. One 429 on the way.

const ORIGIN = 'https://api.raisely.com';
const KEY = 'raisely_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const ts = (k) => ({ createdAt: iso(T0 + k * 60000), updatedAt: iso(T0 + k * 60000) });

const createRaiselyApi = () => {
  let calls = 0;
  const data = { donations: [], profiles: [],
    campaigns: [{ uuid: 'c-1', name: 'Run for Hope', path: 'run-for-hope', currency: 'AUD', goal: 1000000, total: 12500, mode: 'LIVE', status: 'ACTIVE', timezone: 'Australia/Sydney', ...ts(0) }],
    users: [1, 2, 3].map((k) => ({ uuid: `u-${k}`, firstName: 'Sam', lastName: `Lee ${k}`, preferredName: 'Sam', fullName: `Sam Lee ${k}`, email: `sam${k}@lee.example`, phoneNumber: null, country: 'AU', ...ts(k) })),
  };
  for (let k = 0; k < 12; k += 1) data.profiles.push({ uuid: `p-${k}`, campaignUuid: 'c-1', userUuid: `u-${(k % 3) + 1}`, parentUuid: k ? 'p-0' : null, name: k ? `Sam's page ${k}` : 'Run for Hope', path: `page-${k}`, type: k ? 'INDIVIDUAL' : 'GROUP', goal: 50000, total: 1000, donationCount: 2, isCampaignProfile: k === 0, ...ts(k) });
  const addDonation = (k) => data.donations.push({ uuid: `d-${k}`, campaignUuid: 'c-1', profileUuid: `p-${k % 12}`, userUuid: `u-${(k % 3) + 1}`, amount: 2500, fee: 75, total: 2575, currency: 'AUD', type: 'ONLINE', method: 'CREDIT_CARD', status: 'OK', mode: 'LIVE', anonymous: k === 4, private: { giftAid: false }, firstName: 'Sam', lastName: 'Lee', email: 'sam1@lee.example', message: k === 0 ? 'Go Sam!' : null, date: iso(T0 + k * 60000), ...ts(k) });
  for (let k = 0; k < 230; k += 1) addDonation(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ message: 'Invalid authorization token', status: 401 }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests', status: 429 }] } };
    const name = req.path.replace('/v3/', '');
    const rows = data[name];
    if (!rows) return { status: 404, json: { errors: [{ message: 'Not found', status: 404 }] } };
    const limit = Math.min(Number(req.query.get('limit') || 100), 100);
    const offset = Number(req.query.get('offset') || 0);
    const next = offset + limit < rows.length ? `${ORIGIN}/v3/${name}?limit=${limit}&offset=${offset + limit}&sort=createdAt&order=asc` : null;
    return { json: { data: rows.slice(offset, offset + limit), pagination: { total: rows.length, totalPages: Math.ceil(rows.length / limit), offset, limit, nextUrl: next, prevUrl: null } } };
  };
  return { key: KEY, handler, advance: () => { addDonation(230); data.users[0].lastName = 'Renamed'; } };
};

module.exports = { createRaiselyApi, ORIGIN };
