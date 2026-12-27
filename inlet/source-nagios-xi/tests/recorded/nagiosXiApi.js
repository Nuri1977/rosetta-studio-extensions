'use strict';
// Recorded Nagios XI REST API (v1) for the tests, written by hand in the shape
// of Nagios XI's API documentation (Help → REST API Docs); NOT captured from a
// real server. Every name in it is made up.
//
// apikey in the query on <server>/nagiosxi/api/v1. Objects answer
// { recordcount, <kind>: [...] } with every value as text; statehistory takes
// starttime and endtime (Unix seconds). A wrong key answers 200
// { error: 'Invalid API Key' }; one 429 on the way.

const ORIGIN = 'https://nagios.example.com';
const KEY = 'nagios_recorded_key';
const fmt = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createNagiosXiApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const hosts = [1, 2, 3].map((k) => ({ host_object_id: String(100 + k), host_name: `web${k}`, display_name: `web${k}`, address: `10.0.0.${k}`, current_state: k === 3 ? '1' : '0', state_type: '1', output: k === 3 ? 'CRITICAL - Host Unreachable' : 'OK - 10.0.0.1 rta 0.1ms', current_check_attempt: '1', max_check_attempts: '10', problem_has_been_acknowledged: '0', scheduled_downtime_depth: '0', is_flapping: '0', last_check: fmt(T0), next_check: fmt(T0 + 300000), last_state_change: fmt(T0), status_update_time: fmt(T0) }));
  const services = [{ service_object_id: '201', host_object_id: '101', host_name: 'web1', service_description: 'HTTP', display_name: 'HTTP', current_state: '0', state_type: '1', output: 'HTTP OK', current_check_attempt: '1', max_check_attempts: '5', problem_has_been_acknowledged: '0', scheduled_downtime_depth: '0', is_flapping: '0', last_check: fmt(T0), next_check: fmt(T0 + 300000), last_state_change: fmt(T0), status_update_time: fmt(T0) }];
  const history = [];
  const addState = (k, t) => history.push({ statehistory_id: String(k + 1), object_id: '103', objecttype_id: '1', host_name: 'web3', service_description: null, state_time: fmt(t), state_change: '1', state: String(k % 2), state_type: '1', last_state: String((k + 1) % 2), last_hard_state: '0', current_check_attempt: '1', max_check_attempts: '10', output: k % 2 ? 'CRITICAL' : 'OK' });
  const now = Date.now();
  for (let k = 0; k < 40; k += 1) addState(k, now - (40 - k) * 3600000);
  const comments = [{ comment_id: '7', object_id: '103', host_name: 'web3', service_description: null, comment_type: '1', entry_type: '1', author_name: 'Ana', comment_data: 'Looking into it', is_persistent: '1', expires: '0', entry_time: fmt(T0), expiration_time: '1970-01-01 00:00:00' }];
  const downtimes = [{ scheduleddowntime_id: '3', object_id: '102', host_name: 'web2', service_description: null, downtime_type: '2', author_name: 'Ana', comment_data: 'Patching', is_fixed: '1', duration: '3600', was_started: '0', entry_time: fmt(T0), scheduled_start_time: fmt(T0 + 86400000), scheduled_end_time: fmt(T0 + 90000000) }];
  const list = (kind, rows) => ({ json: { recordcount: String(rows.length), [kind]: rows } });
  const handler = (req) => {
    if (req.query.get('apikey') !== KEY) return { json: { error: 'Invalid API Key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    switch (req.path) {
      case '/nagiosxi/api/v1/objects/hoststatus': return list('hoststatus', hosts);
      case '/nagiosxi/api/v1/objects/servicestatus': return list('servicestatus', services);
      case '/nagiosxi/api/v1/objects/comment': return list('comment', comments);
      case '/nagiosxi/api/v1/objects/downtime': return list('scheduleddowntime', downtimes);
      case '/nagiosxi/api/v1/objects/statehistory': {
        const from = Number(req.query.get('starttime')) * 1000;
        const to = Number(req.query.get('endtime')) * 1000;
        return list('stateentry', history.filter((h) => { const t = Date.parse(`${h.state_time}Z`); return t >= from && t <= to; }));
      }
      default: return { status: 404, json: { error: 'No API endpoint' } };
    }
  };
  return { key: KEY, handler, advance: () => { addState(40, Date.now() - 1000); hosts[2].current_state = '0'; } };
};

module.exports = { createNagiosXiApi, ORIGIN };
