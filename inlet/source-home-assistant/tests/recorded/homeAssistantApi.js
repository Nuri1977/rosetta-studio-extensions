'use strict';
// Recorded Home Assistant REST API for the tests, written by hand in the
// shape of the Home Assistant developer docs (REST API); NOT captured from a
// real instance. Every name in it is made up.
//
// Bearer long-lived access token. Lists come whole; the logbook takes its
// start in the path and ?end_time. Times are ISO text. Errors are
// { message }; one 429.

const ORIGIN = 'https://home.example.com';
const TOKEN = 'ha_recorded';
const HOUR = 3600 * 1000;

const createHomeAssistantApi = () => {
  let calls = 0;
  const iso = (t) => new Date(t).toISOString();
  const now = Date.now();
  const state = (entity_id, s, attributes, t) => ({ entity_id, state: s, attributes, last_changed: iso(t), last_updated: iso(t), last_reported: iso(t), context: { id: `ctx-${entity_id}`, parent_id: null, user_id: null } });
  const states = [
    state('light.kitchen', 'on', { friendly_name: 'Kitchen light', brightness: 200, supported_color_modes: ['brightness'] }, now - 2 * HOUR),
    state('sensor.living_room_temperature', '21.4', { friendly_name: 'Living room temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }, now - HOUR),
    state('person.ana', 'home', { friendly_name: 'Ana', latitude: 0, longitude: 0 }, now - 5 * HOUR),
  ];
  const entry = (t, entity_id, name, message, extra = {}) => ({ when: iso(t), entity_id, name, message, state: extra.state, domain: entity_id ? entity_id.split('.')[0] : extra.domain, context_user_id: extra.user ?? null, ...(extra.context || {}) });
  // Three days of entries, two per day, plus one with no entity.
  const logbook = [];
  for (let d = 3; d >= 1; d -= 1) {
    logbook.push(entry(now - d * 24 * HOUR, 'light.kitchen', 'Kitchen light', 'turned on', { state: 'on', user: 'u-ana', context: { context_event_type: 'call_service', context_domain: 'light', context_service: 'turn_on' } }));
    logbook.push(entry(now - d * 24 * HOUR + HOUR, 'light.kitchen', 'Kitchen light', 'turned off', { state: 'off' }));
  }
  logbook.push(entry(now - 30 * HOUR, null, 'Home Assistant', 'started', { domain: 'homeassistant' }));
  const services = [{ domain: 'light', services: { turn_on: { name: 'Turn on' }, turn_off: { name: 'Turn off' }, toggle: { name: 'Toggle' } } }, { domain: 'homeassistant', services: { restart: { name: 'Restart' } } }];
  const events = [{ event: 'state_changed', listener_count: 12 }, { event: 'call_service', listener_count: 3 }];
  const config = { location_name: 'Home', version: '2026.12.3', time_zone: 'Europe/Skopje', country: 'MK', currency: 'EUR', language: 'en', elevation: 240, latitude: 0, longitude: 0, unit_system: { length: 'km', temperature: '°C' }, state: 'RUNNING', safe_mode: false, recovery_mode: false, components: ['light', 'sensor', 'person'], allowlist_external_dirs: ['/not-read'] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const p = decodeURIComponent(req.path.replace('/api', ''));
    if (p === '/config') return { json: config };
    if (p === '/states') return { json: states };
    if (p === '/services') return { json: services };
    if (p === '/events') return { json: events };
    const m = p.match(/^\/logbook\/(.+)$/);
    if (m) {
      const from = Date.parse(m[1]);
      const to = req.query.get('end_time') ? Date.parse(req.query.get('end_time')) : from + 24 * HOUR;
      if (Number.isNaN(from)) return { status: 400, json: { message: 'Invalid datetime' } };
      return { json: logbook.filter((e) => Date.parse(e.when) >= from && Date.parse(e.when) < to).sort((a, b) => a.when.localeCompare(b.when)) };
    }
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => {
    const t = Date.now() - 1000;
    states[0] = state('light.kitchen', 'off', { friendly_name: 'Kitchen light' }, t);
    logbook.push(entry(t, 'light.kitchen', 'Kitchen light', 'turned off', { state: 'off' }));
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createHomeAssistantApi, ORIGIN };
