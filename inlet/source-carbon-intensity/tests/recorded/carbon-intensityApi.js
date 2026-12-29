'use strict';
// Recorded Carbon Intensity answers for the tests, written by hand in the
// shape of the Carbon Intensity API documentation (carbon-intensity.github.io/
// api-definitions); NOT captured from the real service. Every value in it is
// made up.
//
// Times in paths are ISO to the minute (2024-01-01T00:00Z); each answer is
// { data: [...] } with half-hour periods { from, to, ... }. A range over 14
// days, or a time it cannot read, is a 400 { error: { code, message } }.

const ORIGIN = 'https://api.carbonintensity.org.uk';
const HALF = 1800000;
const FUELS = ['biomass', 'coal', 'imports', 'gas', 'nuclear', 'other', 'hydro', 'solar', 'wind'];
const REGIONS = [[1, 'Scottish Hydro Electric Power Distribution', 'North Scotland'], [13, 'UKPN London', 'London'], [17, 'Scotland', 'Scotland']];

const createCarbonIntensityApi = (now) => {
  let latestActual = Math.floor(now / HALF) * HALF - 2 * HALF; // periods starting at or before this have an actual value
  const t = (ms) => `${new Date(ms).toISOString().slice(0, 16)}Z`;
  const index = (v) => (v < 100 ? 'low' : v < 200 ? 'moderate' : 'high');
  const val = (ms) => 80 + Math.round(((ms / HALF) % 48) * 3);
  const mix = (ms) => FUELS.map((fuel, i) => ({ fuel, perc: i === 8 ? 30.5 : Math.round((((ms / HALF) + i) % 10) * 10) / 10 }));
  const parse = (s) => (/^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/.test(s) ? Date.parse(s) : NaN);
  const periods = (a, b) => { const out = []; for (let s = Math.ceil(a / HALF) * HALF; s < b && s < now; s += HALF) out.push(s); return out; };
  const bad = (message) => ({ status: 400, json: { error: { code: '400 Bad Request', message } } });
  const handler = (req) => {
    if (req.path === '/intensity') { const s = Math.floor(now / HALF) * HALF; return { json: { data: [{ from: t(s), to: t(s + HALF), intensity: { forecast: val(s), actual: null, index: index(val(s)) } }] } }; }
    if (req.path === '/intensity/factors') return { json: { data: [{ Biomass: 120, Coal: 937, Dutch_Imports: 474, French_Imports: 53, Gas_Combined_Cycle: 394, Nuclear: 0, Solar: 0, Wind: 0 }] } };
    const m = req.path.match(/^\/(intensity|generation|regional\/intensity)\/([^/]+)\/([^/]+)$/);
    if (!m) return { status: 404, json: { error: { code: '404 Not Found', message: 'Not found' } } };
    const a = parse(m[2]); const b = parse(m[3]);
    if (Number.isNaN(a) || Number.isNaN(b)) return bad('Please enter a valid date/time');
    if (b - a > 14 * 48 * HALF) return bad('The date range is over 14 days');
    const list = periods(a, b);
    if (m[1] === 'intensity') return { json: { data: list.map((s) => ({ from: t(s), to: t(s + HALF), intensity: { forecast: val(s), actual: s <= latestActual ? val(s) + 2 : null, index: index(val(s)) } })) } };
    if (m[1] === 'generation') return { json: { data: list.map((s) => ({ from: t(s), to: t(s + HALF), generationmix: mix(s) })) } };
    return { json: { data: list.map((s) => ({ from: t(s), to: t(s + HALF), regions: REGIONS.map(([regionid, dnoregion, shortname]) => ({ regionid, dnoregion, shortname, intensity: { forecast: val(s) + regionid, index: index(val(s) + regionid) }, generationmix: mix(s) })) })) } };
  };
  const advance = () => { latestActual += 2 * HALF; };
  return { handler, advance };
};

module.exports = { createCarbonIntensityApi, ORIGIN, HALF };
