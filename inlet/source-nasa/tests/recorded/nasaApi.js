'use strict';
// Recorded NASA API for the tests, written by hand in the shape of the
// api.nasa.gov documentation (APOD, NeoWs feed and DONKI); NOT captured from
// the real API. Every value in it is made up.
//
// api_key goes in the query on api.nasa.gov. APOD with start_date and end_date
// answers a list of pictures; the NeoWs feed takes at most 7 days and groups
// objects under each date in near_earth_objects; DONKI FLR, CME and GST take
// startDate and endDate and answer a list (times like 2026-12-20T03:10Z). A bad
// key answers 403 { error: { code: 'API_KEY_INVALID', message } }.

const ORIGIN = 'https://api.nasa.gov';
const KEY = 'nasa0123456789abcdefghijklmnopqrstuvwxy';

const createNasaApi = () => {
  let calls = 0;
  let last = '2026-12-20';
  const inRange = (d, a, b) => d >= a && d <= b;
  const neo = (id, date, km) => ({ links: { self: `https://api.nasa.gov/neo/rest/v1/neo/${id}` }, id, neo_reference_id: id, name: `(2026 X${id.slice(-2)})`, nasa_jpl_url: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${id}`, absolute_magnitude_h: 24.1, estimated_diameter: { kilometers: { estimated_diameter_min: 0.03, estimated_diameter_max: 0.07 } }, is_potentially_hazardous_asteroid: id === '3000002', close_approach_data: [{ close_approach_date: date, close_approach_date_full: `${date} 05:12`, epoch_date_close_approach: Date.parse(`${date}T05:12:00Z`), relative_velocity: { kilometers_per_second: '12.5', kilometers_per_hour: '45000' }, miss_distance: { astronomical: '0.02', lunar: '7.8', kilometers: String(km) }, orbiting_body: 'Earth' }], is_sentry_object: false });
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://api.nasa.gov:443' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit. Try again later.' } } };
    if (req.path === '/planetary/apod') {
      const all = ['2026-12-10', '2026-12-15', '2026-12-20', '2026-12-22'].filter((d) => d <= last);
      if (!q.get('start_date')) return { json: { date: last, title: 'A made-up nebula', explanation: 'Made up.', media_type: 'image', url: 'https://apod.nasa.gov/apod/image/x.jpg', service_version: 'v1' } };
      if (q.get('end_date') > '2026-12-28') return { status: 400, json: { code: 400, msg: 'Date must be between Jun 16, 1995 and today.', service_version: 'v1' } };
      return { json: all.filter((d) => inRange(d, q.get('start_date'), q.get('end_date'))).map((d, k) => ({ date: d, title: `Picture ${d}`, explanation: 'Made up.', media_type: k === 1 ? 'video' : 'image', url: `https://apod.nasa.gov/apod/image/${d}.jpg`, hdurl: k === 1 ? undefined : `https://apod.nasa.gov/apod/image/${d}_hd.jpg`, thumbnail_url: k === 1 ? 'https://img.youtube.com/vi/x/0.jpg' : undefined, copyright: k === 0 ? '\nJane Doe\n' : undefined, service_version: 'v1' })) };
    }
    if (req.path === '/neo/rest/v1/feed') {
      const a = q.get('start_date'); const b = q.get('end_date');
      if ((Date.parse(b) - Date.parse(a)) / 86400000 > 7 || b < a) return { status: 400, json: { code: 400, http_error: 'BAD_REQUEST', error_message: 'Date Format Exception - Expected format (yyyy-mm-dd) - The Feed date limit is only 7 Days' } };
      const days = {};
      const add = (d, o) => { if (inRange(d, a, b) && d <= last) (days[d] = days[d] || []).push(o); };
      add('2026-12-12', neo('3000001', '2026-12-12', 3000000)); add('2026-12-12', neo('3000002', '2026-12-12', 900000)); add('2026-12-19', neo('3000003', '2026-12-19', 5100000)); add('2026-12-22', neo('3000004', '2026-12-22', 7000000));
      return { json: { links: {}, element_count: Object.values(days).flat().length, near_earth_objects: days } };
    }
    if (req.path.startsWith('/DONKI/')) {
      const a = q.get('startDate'); const b = q.get('endDate');
      const pick = (rows, f) => rows.filter((r) => inRange(r[f].slice(0, 10), a, b) && r[f].slice(0, 10) <= last);
      if (req.path === '/DONKI/FLR') return { json: pick([{ flrID: '2026-12-11T03:10:00-FLR-001', instruments: [{ displayName: 'GOES-P: EXIS 1.0-8.0' }], beginTime: '2026-12-11T03:10Z', peakTime: '2026-12-11T03:22Z', endTime: '2026-12-11T03:40Z', classType: 'M1.2', sourceLocation: 'N15E22', activeRegionNum: 14001, linkedEvents: null, link: 'https://webtools.ccmc.gsfc.nasa.gov/DONKI/view/FLR/1/-1' }, { flrID: '2026-12-21T10:00:00-FLR-001', instruments: [], beginTime: '2026-12-21T10:00Z', peakTime: '2026-12-21T10:09Z', endTime: null, classType: 'X1.0', sourceLocation: 'S08W30', activeRegionNum: null, linkedEvents: [{ activityID: '2026-12-21T10:30:00-CME-001' }], link: 'https://webtools.ccmc.gsfc.nasa.gov/DONKI/view/FLR/2/-1' }], 'beginTime') };
      if (req.path === '/DONKI/CME') return { json: pick([{ activityID: '2026-12-14T08:00:00-CME-001', catalog: 'M2M_CATALOG', startTime: '2026-12-14T08:00Z', sourceLocation: '', activeRegionNum: null, link: 'https://webtools.ccmc.gsfc.nasa.gov/DONKI/view/CME/3/-1', note: 'Made up.', instruments: [{ displayName: 'SOHO: LASCO/C2' }], cmeAnalyses: [{ speed: 450, type: 'S' }], linkedEvents: null }], 'startTime') };
      if (req.path === '/DONKI/GST') return { json: pick([{ gstID: '2026-12-16T12:00:00-GST-001', startTime: '2026-12-16T12:00Z', allKpIndex: [{ observedTime: '2026-12-16T15:00Z', kpIndex: 6, source: 'NOAA' }], linkedEvents: null, link: 'https://webtools.ccmc.gsfc.nasa.gov/DONKI/view/GST/4/-1' }], 'startTime') };
    }
    return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'No api found' } } };
  };
  return { handler, advance: () => { last = '2026-12-28'; } };
};

module.exports = { createNasaApi, ORIGIN, KEY };
