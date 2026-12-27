'use strict';
// Recorded Icinga 2 REST API for the tests, written by hand in the shape of
// Icinga's API documentation (icinga.com/docs/icinga-2/latest/doc/12-icinga2-api/);
// NOT captured from a real server. Every host and service in it is made up.
//
// Basic authentication with an ApiUser. Object lists answer
// { results: [{ name, type, attrs, joins, meta }] }, whole; times are Unix
// seconds with fractions.

const ORIGIN = 'https://icinga.example.com:5665';
const USER = 'inlet';
const PASS = 'icinga_recorded';

const createIcinga2Api = () => {
  let calls = 0;
  const host = (k, state) => ({ name: `web-${k}`, type: 'Host', attrs: { name: `web-${k}`, display_name: `Web ${k}`, address: `10.0.2.${k}`, address6: '', state, state_type: 1, last_check: 1798704000.5 + k, last_state_change: 1798600000.25, check_command: 'hostalive', groups: ['linux'], vars: { os: 'Linux' }, zone: 'master', acknowledgement: 0, downtime_depth: 0, enable_notifications: true, last_check_result: { output: state ? 'PING CRITICAL - Packet loss = 100%' : 'PING OK - Packet loss = 0%' } }, joins: {}, meta: {} });
  const svc = (h, s, state) => ({ name: `${h}!${s}`, type: 'Service', attrs: { name: s, host_name: h, display_name: s, state, state_type: 1, last_check: 1798704100, last_state_change: 1798600100, check_command: s, groups: [], vars: {}, zone: 'master', acknowledgement: state ? 1 : 0, downtime_depth: 0, enable_notifications: true, last_check_result: { output: `${s.toUpperCase()} ${state ? 'CRITICAL' : 'OK'}` } }, joins: {}, meta: {} });
  const data = {
    '/v1/objects/hosts': [host(1, 0), host(2, 1)],
    '/v1/objects/services': [svc('web-1', 'disk', 0), svc('web-1', 'load', 0), svc('web-2', 'http', 2)],
    '/v1/objects/downtimes': [{ name: 'web-1!disk!a1b2', type: 'Downtime', attrs: { host_name: 'web-1', service_name: 'disk', author: 'ops', comment: 'Disk swap', start_time: 1798700000, end_time: 1798707200, entry_time: 1798690000, fixed: true, duration: 0, was_cancelled: false } }],
    '/v1/objects/comments': [{ name: 'web-2!http!c3d4', type: 'Comment', attrs: { host_name: 'web-2', service_name: 'http', author: 'ops', text: 'Looking into it', entry_type: 4, entry_time: 1798701000, expire_time: 0, persistent: false } }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { error: 401, status: 'Unauthorized. Please check your user credentials.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: 503, status: 'Service Unavailable' } };
    if (req.path === '/v1/status/IcingaApplication') return { json: { results: [{ name: 'IcingaApplication', perfdata: [], status: { icingaapplication: { app: { version: 'r2.14.3-1', node_name: 'master' } } } }] } };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { error: 404, status: 'The requested path could not be found.' } };
    return { json: { results: rows } };
  };
  const advance = () => { data['/v1/objects/hosts'][1] = host(2, 0); data['/v1/objects/services'].push(svc('web-2', 'ssh', 0)); data['/v1/objects/comments'] = []; };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createIcinga2Api, ORIGIN };
