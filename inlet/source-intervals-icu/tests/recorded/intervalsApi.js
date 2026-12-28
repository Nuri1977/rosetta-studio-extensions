'use strict';
// Recorded intervals.icu API for the tests, written by hand in the shape of
// the intervals.icu API documentation (intervals.icu/api/v1/docs); NOT
// captured from a real athlete. Every name in it is made up.
//
// Basic auth with the user name API_KEY on https://intervals.icu/api/v1;
// athlete 0 is the key's own athlete. Lists are plain arrays for oldest and
// newest days (both included). One 429.

const ORIGIN = 'https://intervals.icu';
const KEY = 'icu_recorded_key';
const DAY = 86400000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createIntervalsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const activities = [];
  const add = (k, t) => activities.push({ id: `i${1000 + k}`, start_date: `${new Date(t).toISOString().slice(0, 19)}Z`, start_date_local: new Date(t + 3600000).toISOString().slice(0, 19), type: k % 3 ? 'Ride' : 'Run', name: `Workout ${k}`, description: null, distance: 20000 + k, moving_time: 3600, elapsed_time: 3700, total_elevation_gain: 120, average_speed: 6.1, max_speed: 12.4, average_heartrate: 142, max_heartrate: 171, average_cadence: 85, icu_average_watts: 180, icu_training_load: 60, icu_intensity: 72.5, calories: 700, trainer: false, commute: k === 2, device_name: 'Garmin Edge', source: 'GARMIN_CONNECT' });
  for (let k = 1; k <= 190; k += 1) add(k, T0 + k * DAY + 7 * 3600000);
  const wellness = [];
  for (let k = 0; k < 200; k += 1) wellness.push({ id: day(T0 + k * DAY), ctl: 40 + k / 10, atl: 45, rampRate: 0.5, ctlLoad: 50, atlLoad: 50, weight: k % 7 ? null : 70.5, restingHR: 52, hrv: 61, hrvSDNN: null, sleepSecs: 27000, sleepScore: 80, sleepQuality: 2, steps: 9000, soreness: null, fatigue: null, stress: null, mood: null, motivation: null, updated: new Date(T0 + k * DAY).toISOString() });
  const events = [{ id: 501, start_date_local: `${day(Date.now() + 3 * DAY)}T00:00:00`, end_date_local: null, category: 'WORKOUT', name: 'Sweet spot 3x15', description: '', type: 'Ride', moving_time: 5400, distance: null, icu_training_load: 90 }, { id: 502, start_date_local: `${day(Date.now() + 40 * DAY)}T00:00:00`, end_date_local: null, category: 'RACE_A', name: 'Ohrid gran fondo', description: '', type: 'Ride', moving_time: null, distance: 120000, icu_training_load: null }];
  const within = (rows, q, key) => rows.filter((r) => r[key].slice(0, 10) >= q.get('oldest') && r[key].slice(0, 10) <= q.get('newest'));
  const handler = (req) => {
    const auth = req.headers.authorization || '';
    if (auth !== `Basic ${Buffer.from(`API_KEY:${KEY}`).toString('base64')}`) return { status: 401, json: { status: 401, error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (!req.path.startsWith('/api/v1/athlete/0')) return { status: 404, json: { error: 'Athlete not found' } };
    const p = req.path.slice('/api/v1/athlete/0'.length);
    if (p === '') return { json: { id: 'i12345', name: 'Test Rider', sex: null } };
    if (!req.query.get('oldest')) return { status: 400, json: { error: 'oldest is required' } };
    if (p === '/activities') return { json: within(activities, req.query, 'start_date_local') };
    if (p === '/wellness') return { json: within(wellness, req.query, 'id') };
    if (p === '/events') return { json: within(events, req.query, 'start_date_local') };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, day, advance: () => { add(191, Date.now() - 3600000); wellness[wellness.length - 3].weight = 69.9; } };
};

module.exports = { createIntervalsApi, ORIGIN };
