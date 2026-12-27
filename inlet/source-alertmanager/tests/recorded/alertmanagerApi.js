'use strict';
// Recorded Alertmanager API v2 for the tests, written by hand in the shape of
// Alertmanager's OpenAPI spec (prometheus/alertmanager api/v2/openapi.yaml);
// NOT captured from a real server. Every name in it is made up.
//
// No sign-in of its own; these tests put basic authentication in front, as a
// proxy or the web config file would. Lists come whole as arrays.

const ORIGIN = 'https://alertmanager.example.com';
const USER = 'inlet';
const PASS = 'am_recorded';

const createAlertmanagerApi = () => {
  let calls = 0;
  const alert = (k, name, state) => ({ fingerprint: `f${k}00a1b2c3d4e5f6`, labels: { alertname: name, severity: k === 1 ? 'critical' : 'warning', instance: `web-${k}:9100` }, annotations: { summary: `${name} on web-${k}` }, startsAt: `2026-12-2${k}T08:00:00.000Z`, endsAt: '2026-12-27T12:00:00.000Z', updatedAt: `2026-12-2${k}T08:05:00.000Z`, generatorURL: `http://prometheus.example.com/graph?g0.expr=up${k}`, status: { state, silencedBy: state === 'suppressed' ? ['s-1'] : [], inhibitedBy: [] }, receivers: [{ name: 'oncall' }] });
  const alerts = [alert(1, 'InstanceDown', 'active'), alert(2, 'HighLatency', 'suppressed')];
  const silences = [{ id: 's-1', status: { state: 'active' }, updatedAt: '2026-12-22T09:00:00.000Z', comment: 'Deploy window', createdBy: 'ops', startsAt: '2026-12-22T09:00:00.000Z', endsAt: '2026-12-28T09:00:00.000Z', matchers: [{ name: 'alertname', value: 'HighLatency', isRegex: false, isEqual: true }] }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'Service Unavailable' };
    if (req.path === '/api/v2/status') return { json: { cluster: { name: '01HX', status: 'ready', peers: [] }, versionInfo: { version: '0.27.0' }, config: { original: '' }, uptime: '2026-12-20T00:00:00.000Z' } };
    if (req.path === '/api/v2/alerts') return { json: req.query.get('silenced') === 'false' ? alerts.filter((a) => a.status.state === 'active') : alerts };
    if (req.path === '/api/v2/silences') return { json: silences };
    if (req.path === '/api/v2/alerts/groups') return { json: [{ labels: { alertname: 'InstanceDown' }, receiver: { name: 'oncall' }, alerts: alerts.filter((a) => a.labels.alertname === 'InstanceDown') }, { labels: { severity: 'warning' }, receiver: { name: 'oncall' }, alerts: alerts.filter((a) => a.labels.severity === 'warning') }] };
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => { alerts[1].status = { state: 'active', silencedBy: [], inhibitedBy: [] }; alerts.push(alert(3, 'DiskFull', 'active')); silences[0].status.state = 'expired'; };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createAlertmanagerApi, ORIGIN };
