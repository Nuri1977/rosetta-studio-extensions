'use strict';
// Recorded Prometheus HTTP API v1 for the tests, written by hand in the shape
// of Prometheus's API documentation (prometheus.io/docs/prometheus/latest/querying/api);
// NOT captured from a real server. Every job and address in it is made up.
//
// Basic auth here (web.yml). Answers are { status, data }; nothing is paged.

const ORIGIN = 'https://prometheus.example.com';
const AUTH = `Basic ${Buffer.from('reader:secret pass').toString('base64')}`;

const createPrometheusApi = () => {
  let calls = 0;
  const target = (k) => ({ discoveredLabels: { __address__: `10.0.2.${k}:9100` }, labels: { instance: `10.0.2.${k}:9100`, job: 'node' }, scrapePool: 'node', scrapeUrl: `http://10.0.2.${k}:9100/metrics`, globalUrl: `http://host-${k}:9100/metrics`, lastError: k === 2 ? 'connection refused' : '', lastScrape: '2026-10-01T08:00:00.123Z', lastScrapeDuration: 0.0123, health: k === 2 ? 'down' : 'up', scrapeInterval: '15s', scrapeTimeout: '10s' });
  const targets = [1, 2].map(target);
  const alerts = [{ labels: { alertname: 'InstanceDown', instance: '10.0.2.2:9100', job: 'node', severity: 'page' }, annotations: { summary: 'Instance down' }, state: 'firing', activeAt: '2026-10-01T07:55:00Z', value: '0e+00' }];
  const rule = (name, type) => ({ name, query: type === 'alerting' ? 'up == 0' : 'sum by (job) (up)', type, health: 'ok', state: type === 'alerting' ? 'firing' : undefined, duration: type === 'alerting' ? 300 : undefined, labels: {}, annotations: {}, lastError: '', evaluationTime: 0.0004, lastEvaluation: '2026-10-01T08:00:01Z' });
  const groups = [{ name: 'node', file: '/etc/prometheus/rules.yml', interval: 30, rules: [rule('InstanceDown', 'alerting'), rule('job:up:sum', 'recording')] }];
  const result = () => targets.map((t) => ({ metric: { __name__: 'up', ...t.labels }, value: [1790000000.5, t.health === 'up' ? '1' : '0'] }));
  const ok = (data) => ({ json: { status: 'success', data } });
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/api/v1/status/buildinfo') return ok({ version: '2.53.0', revision: 'abc' });
    if (req.path === '/api/v1/targets') return ok({ activeTargets: targets, droppedTargets: [] });
    if (req.path === '/api/v1/alerts') return ok({ alerts });
    if (req.path === '/api/v1/rules') return ok({ groups });
    if (req.path === '/api/v1/query') {
      if (req.query.get('query') !== 'up') return { status: 400, json: { status: 'error', errorType: 'bad_data', error: 'unexpected query' } };
      return ok({ resultType: 'vector', result: result() });
    }
    return { status: 404, text: '404 page not found' };
  };
  const advance = () => { targets.push(target(3)); groups[0].rules.push(rule('job:target:count', 'recording')); groups[0].rules[2].query = 'count by (job) (up)'; };
  return { handler, advance };
};

module.exports = { createPrometheusApi, ORIGIN };
