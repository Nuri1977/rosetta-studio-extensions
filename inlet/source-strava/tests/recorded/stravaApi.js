'use strict';
// Recorded Strava API for the tests, written by hand in the shape of
// Strava's API v3 documentation (developers.strava.com); NOT captured from a
// real account. Every name in it is made up.
//
// Sign-in: POST www.strava.com/oauth/token with grant_type refresh_token
// gives a bearer access token. /api/v3/athlete answers the athlete,
// /athlete/activities (after, page, per_page) and /athlete/clubs bare lists,
// /athletes/{id}/stats the totals. Errors answer { message, errors: [...] }.

const ORIGIN = 'https://www.strava.com';
const CLIENT_ID = '4242';
const CLIENT_SECRET = 'strava_recorded_secret';
const REFRESH = 'strava_recorded_refresh';
const T0 = Date.UTC(2026, 0, 1, 6);
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const B = '/api/v3';

const createStravaApi = () => {
  let calls = 0;
  let issued = 0;
  const acts = [];
  const add = (k) => { const t = T0 + k * 6 * 3600000; acts.push({ id: 1000000 + k, name: k % 4 ? `Morning Run ${k}` : `Evening Ride ${k}`, type: k % 4 ? 'Run' : 'Ride', sport_type: k % 4 ? 'Run' : 'Ride', distance: k % 4 ? 5000 + k : 30000 + k * 10, moving_time: 1800 + k, elapsed_time: 1900 + k, total_elevation_gain: 40.5, start_date: iso(t), start_date_local: iso(t + 3600000), timezone: '(GMT+01:00) Europe/Skopje', utc_offset: 3600, achievement_count: k % 3, kudos_count: k % 5, comment_count: 0, athlete_count: 1, photo_count: 0, trainer: k % 10 === 0, commute: false, manual: false, private: k % 20 === 0, visibility: k % 20 === 0 ? 'only_me' : 'everyone', gear_id: k % 4 ? 'g101' : 'b202', workout_type: null, average_speed: 2.9, max_speed: 4.1, average_watts: k % 4 ? null : 180.2, kilojoules: k % 4 ? null : 400.1, has_heartrate: true, average_heartrate: 140.5, max_heartrate: 171, elev_high: 300.2, elev_low: 250.1, map: { id: `a${k}`, summary_polyline: 'ki{eFvqfiVqAWQIGEEKAYJgBVqDJ{BHa@jAkNJw@' }, start_latlng: [42.0, 21.4], end_latlng: [42.01, 21.41] }); };
  for (let k = 0; k < 450; k += 1) add(k);
  const athlete = { id: 777, username: 'ana_runs', firstname: 'Ana', lastname: 'Petrova', city: 'Skopje', state: null, country: 'North Macedonia', sex: 'F', premium: true, summit: true, weight: 61.2, measurement_preference: 'meters', ftp: null, created_at: '2019-03-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' };
  const tot = (n) => ({ count: n, distance: n * 5000.5, moving_time: n * 1800, elapsed_time: n * 1900, elevation_gain: n * 40, achievement_count: n });
  const stats = { biggest_ride_distance: 120500.3, biggest_climb_elevation_gain: 880.1, recent_ride_totals: tot(3), recent_run_totals: tot(9), recent_swim_totals: tot(0), ytd_ride_totals: tot(110), ytd_run_totals: tot(340), ytd_swim_totals: tot(0), all_ride_totals: { count: 400, distance: 9000000 }, all_run_totals: { count: 1200, distance: 7000000 }, all_swim_totals: { count: 2, distance: 3000 } };
  const clubs = [{ id: 31, name: 'Vardar Runners', sport_type: 'running', city: 'Skopje', state: null, country: 'North Macedonia', private: false, member_count: 340, url: 'vardar-runners', membership: 'member', admin: false, owner: false }, { id: 32, name: 'Weekend Wheels', sport_type: 'cycling', city: 'Skopje', state: null, country: 'North Macedonia', private: true, member_count: 25, url: 'weekend-wheels', membership: 'member', admin: true, owner: false }];
  const handler = (req) => {
    if (req.path === '/oauth/token') {
      const b = req.body || {};
      if (req.method !== 'POST') return { status: 404, json: { message: 'Record Not Found', errors: [] } };
      if (String(b.client_id) !== CLIENT_ID || b.client_secret !== CLIENT_SECRET) return { status: 401, json: { message: 'Bad Request', errors: [{ resource: 'Application', field: 'client_id', code: 'invalid' }] } };
      if (b.grant_type !== 'refresh_token' || b.refresh_token !== REFRESH) return { status: 400, json: { message: 'Bad Request', errors: [{ resource: 'RefreshToken', field: 'refresh_token', code: 'invalid' }] } };
      issued += 1;
      return { json: { token_type: 'Bearer', access_token: `strava_access_${issued}`, expires_at: Math.floor(Date.now() / 1000) + 21600, expires_in: 21600, refresh_token: REFRESH } };
    }
    if (!/^Bearer strava_access_\d+$/.test(req.headers.authorization || '')) return { status: 401, json: { message: 'Authorization Error', errors: [{ resource: 'Athlete', field: 'access_token', code: 'invalid' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate Limit Exceeded', errors: [] } };
    if (req.path === `${B}/athlete`) return { json: athlete };
    if (req.path === `${B}/athletes/777/stats`) return { json: stats };
    const per = Math.min(Number(req.query.get('per_page') || 30), 200);
    const page = Number(req.query.get('page') || 1);
    if (req.path === `${B}/athlete/clubs`) return { json: clubs.slice((page - 1) * per, page * per) };
    if (req.path !== `${B}/athlete/activities`) return { status: 404, json: { message: 'Record Not Found', errors: [{ resource: 'resource', field: 'path', code: 'invalid' }] } };
    const after = Number(req.query.get('after') || 0);
    const rows = acts.filter((a) => Date.parse(a.start_date) / 1000 > after);
    return { json: rows.slice((page - 1) * per, page * per) };
  };
  return { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, refresh: REFRESH, handler, advance: () => { add(450); acts[2].name = 'Renamed run'; } };
};

module.exports = { createStravaApi, ORIGIN };
