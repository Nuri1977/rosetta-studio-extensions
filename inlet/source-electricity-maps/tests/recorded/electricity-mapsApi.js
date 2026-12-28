'use strict';
// Recorded Electricity Maps answers for the tests, written by hand in the
// shape of the Electricity Maps API v3 documentation
// (portal.electricitymaps.com/docs); NOT captured from the real service.
// Every figure in it is made up.
//
// /v3/zones answers an object keyed by zone; /v3/carbon-intensity/latest,
// /v3/carbon-intensity/history and /v3/power-breakdown/history take a zone
// and the auth-token header, and history gives the last 24 hours, one entry
// an hour. A wrong token is a 401 and an unknown zone a 400, each with a
// message.

const ORIGIN = 'https://api.electricitymap.org';
const H = 3600000;
const TOKEN = 'em-test-token';

const createElectricityMapsApi = (nowHourMs) => {
  const ZONES = { DE: { zoneName: 'Germany', base: 380 }, FR: { zoneName: 'France', base: 50 } };
  let last = nowHourMs;
  const iso = (t) => new Date(t).toISOString();
  const entry = (z, t) => ({ zone: z, datetime: iso(t), updatedAt: iso(t + 2 * H), createdAt: iso(t - H), isEstimated: t > last - 3 * H, estimationMethod: t > last - 3 * H ? 'TIME_SLICER_AVERAGE' : null });
  const handler = (req) => {
    if (req.path === '/v3/zones') return { json: { DE: { zoneName: 'Germany', access: ['carbon-intensity/history', 'power-breakdown/history'] }, FR: { zoneName: 'France', access: ['carbon-intensity/history'] }, 'US-CAL-CISO': { zoneName: 'CAISO', countryName: 'USA', displayName: 'CAISO' } } };
    if (req.headers['auth-token'] !== TOKEN) return { status: 401, json: { status: 'error', message: 'Invalid authentication token' } };
    const z = req.query.get('zone');
    if (!ZONES[z]) return { status: 400, json: { status: 'error', message: `Zone '${z}' does not exist.` } };
    const b = ZONES[z].base;
    if (req.path === '/v3/carbon-intensity/latest') return { json: { zone: z, carbonIntensity: b, datetime: iso(last), emissionFactorType: 'lifecycle', isEstimated: true } };
    const hours = Array.from({ length: 24 }, (_, i) => last - (23 - i) * H);
    if (req.path === '/v3/carbon-intensity/history') return { json: { zone: z, history: hours.map((t) => ({ ...entry(z, t), carbonIntensity: b + ((t / H) % 24), emissionFactorType: 'lifecycle' })) } };
    if (req.path === '/v3/power-breakdown/history') return { json: { zone: z, history: hours.map((t) => ({ ...entry(z, t), powerConsumptionBreakdown: { nuclear: 1000, wind: 2000, solar: (t / H) % 24 > 6 ? 500 : 0 }, powerProductionBreakdown: { nuclear: 1100, wind: 2100 }, powerImportBreakdown: { AT: 100 }, powerExportBreakdown: { NL: 50 }, fossilFreePercentage: 61, renewablePercentage: 45, powerConsumptionTotal: 50000, powerProductionTotal: 48000, powerImportTotal: 3000, powerExportTotal: 1000 })) } };
    return { status: 404, json: { status: 'error', message: 'Not found' } };
  };
  const advance = () => { last += 5 * H; };
  return { handler, advance, TOKEN };
};

module.exports = { createElectricityMapsApi, ORIGIN };
