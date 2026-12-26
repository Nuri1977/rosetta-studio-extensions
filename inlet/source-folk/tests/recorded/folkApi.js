'use strict';
// Recorded folk API (v1) for the tests, written by hand in the shape of folk's
// API reference (developer.folk.app); NOT captured from a real workspace.
// Every name and number in it is made up.
//
// API key (Authorization: Bearer <key>) on https://api.folk.app/v1. Lists take
// limit (up to 100) and cursor and answer { data: { items, pagination:
// { nextLink } } }. Errors are { error: { code, message } }; one 429.

const ORIGIN = 'https://api.folk.app';
const KEY = 'recorded_folk_key';

const createFolkApi = () => {
  let calls = 0;
  const lists = {
    people: [],
    companies: [{ id: 'com_1a2b3c', name: 'Acme Studio', description: 'Design agency', industry: 'Design', employeeRange: '11-50', foundationYear: '2015', fundingRaised: '0', lastFundingDate: null, emails: ['hello@acme.example.com'], phones: [], urls: ['https://acme.example.com'], addresses: ['Paris, France'], groups: [{ id: 'grp_1', name: 'Clients' }], customFieldValues: {}, createdBy: { id: 'usr_1', fullName: 'Sam Lee', email: 'sam@example.com' }, createdAt: '2026-01-02T10:00:00.000Z' }],
    groups: [{ id: 'grp_1', name: 'Clients' }, { id: 'grp_2', name: 'Investors' }],
  };
  const add = (k) => lists.people.push({ id: `per_${String(k).padStart(5, '0')}`, firstName: `Ana${k}`, lastName: 'Diaz', fullName: `Ana${k} Diaz`, description: '', jobTitle: k % 4 ? 'Designer' : 'Founder', birthday: k % 10 ? null : '1990-05-01', emails: [`ana${k}@example.com`], phones: [], urls: [], addresses: [], companies: [{ id: 'com_1a2b3c', name: 'Acme Studio' }], groups: [{ id: 'grp_1', name: 'Clients' }], customFieldValues: { grp_1: { Stage: 'Lead' } }, createdBy: { id: 'usr_1', fullName: 'Sam Lee', email: 'sam@example.com' }, createdAt: '2026-01-03T10:00:00.000Z' });
  for (let k = 0; k < 230; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: { code: 'UNAUTHORIZED', message: 'Invalid API key' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'RATE_LIMITED', message: 'Too many requests' } } };
    const name = req.path.replace('/v1/', '');
    const list = lists[name];
    if (!list) return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'Not found' } } };
    const size = Number(req.query.get('limit') || 20);
    const start = Number(Buffer.from(req.query.get('cursor') || 'MA==', 'base64').toString());
    const more = start + size < list.length;
    const cursor = Buffer.from(String(start + size)).toString('base64');
    return { json: { data: { items: list.slice(start, start + size), pagination: more ? { nextLink: `${ORIGIN}/v1/${name}?limit=${size}&cursor=${encodeURIComponent(cursor)}` } : {} } } };
  };
  return { key: KEY, handler, advance: () => add(230) };
};

module.exports = { createFolkApi, ORIGIN };
