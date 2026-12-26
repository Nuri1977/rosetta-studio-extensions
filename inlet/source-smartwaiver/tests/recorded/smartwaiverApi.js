'use strict';
// Recorded Smartwaiver API for the tests, written by hand in the shape of the
// Smartwaiver API v4 documentation (api.smartwaiver.com); NOT captured from a
// real account. Every name and number in it is made up.
//
// API key (Authorization: Bearer <key>) on https://api.smartwaiver.com/v4.
// /waivers takes limit (up to 300), offset and fromDts, and answers
// { version, id, ts, type: 'waivers', waivers: [...] }; times are UTC text
// "YYYY-MM-DD HH:MM:SS". Errors are { type: 'error', message }; one 429.

const ORIGIN = 'https://api.smartwaiver.com';
const KEY = 'recorded_smartwaiver_key';

const createSmartwaiverApi = () => {
  let calls = 0;
  const waivers = [];
  const add = (k, created) => waivers.push({ waiverId: `6jebdfxzvrdkd${String(k).padStart(4, '0')}`, templateId: 'sprswrvh2keeh', title: 'Demo Waiver', createdOn: created, expirationDate: '', expired: false, verified: true, kiosk: k % 3 === 0, firstName: `Kyle${k}`, middleName: '', lastName: 'Smith', dob: '2008-12-25', isMinor: k === 7, autoTag: '', tags: ['Green Team'], flags: [], prefillId: '', externalId: '' });
  for (let k = 0; k < 215; k += 1) add(k, `2026-01-${String(1 + Math.floor(k / 10)).padStart(2, '0')} 1${k % 10}:00:00`);
  const env = (type, body) => ({ version: 4, id: 'a0256461ca244278b412ab3238f5efd2', ts: '2026-02-01T10:00:00+00:00', type, ...body });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { version: 4, type: 'error', message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { version: 4, type: 'error', message: 'Too Many Requests' } };
    if (req.path === '/v4/templates') return { json: env('templates', { templates: [{ templateId: 'sprswrvh2keeh', title: 'Demo Waiver', publishedVersion: 78015, publishedOn: '2025-12-02 18:58:01', webUrl: 'https://waiver.smartwaiver.com/w/sprswrvh2keeh/web/', kioskUrl: 'https://waiver.smartwaiver.com/w/sprswrvh2keeh/kiosk/', vanityUrls: [], webhook: { endpoint: '', emailValidationRequired: 'both' } }] }) };
    if (req.path === '/v4/waivers') {
      const limit = Number(req.query.get('limit') || 20);
      if (limit > 300) return { status: 400, json: env('error', { message: 'limit must be 300 or less' }) };
      const offset = Number(req.query.get('offset') || 0);
      const from = req.query.get('fromDts');
      const t = from ? Date.parse(from) : -Infinity;
      const list = waivers.filter((w) => Date.parse(`${w.createdOn.replace(' ', 'T')}Z`) >= t);
      return { json: env('waivers', { waivers: list.slice(offset, offset + limit) }) };
    }
    return { status: 404, json: env('error', { message: 'Route not found' }) };
  };
  return { key: KEY, handler, advance: () => add(215, '2026-02-01 09:00:00') };
};

module.exports = { createSmartwaiverApi, ORIGIN };
