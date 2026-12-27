'use strict';
// Recorded OpenObserve REST API for the tests, written by hand in the shape of
// OpenObserve's API reference; NOT captured from a real instance. Every
// stream, user and alert in it is made up.
//
// Basic sign-in with an email and password on /api/…; one organization's
// objects are under /api/<org>/…. Stream times are microseconds since 1970.

const ORIGIN = 'https://openobserve.example.com';
const EMAIL = 'inlet@example.com';
const PASSWORD = 'recorded-passcode';
const US = (iso) => Date.parse(iso) * 1000;

const createOpenObserveApi = () => {
  let calls = 0;
  const stream = (name, type, docs) => ({ name, storage_type: 's3', stream_type: type, stats: { created_at: US('2026-11-01T00:00:00Z'), doc_time_min: US('2026-11-01T00:00:00Z'), doc_time_max: US('2026-12-27T10:00:00Z'), doc_num: docs, file_num: Math.ceil(docs / 1000), storage_size: docs / 1000, compressed_size: docs / 8000, index_size: 0 }, settings: { partition_keys: {}, full_text_search_keys: ['log'], data_retention: 30 } });
  const streams = [stream('default', 'logs', 120000), stream('k8s_events', 'logs', 5000), stream('cpu_usage', 'metrics', 90000), stream('default', 'traces', 300)];
  const users = [{ email: 'inlet@example.com', first_name: 'Inlet', last_name: 'Reader', role: 'admin', is_external: false }, { email: 'ana@example.com', first_name: 'Ana', last_name: 'Lee', role: 'member', is_external: true }];
  const alerts = [{ name: 'error_spike', stream_type: 'logs', stream_name: 'default', is_real_time: false, enabled: true, owner: 'inlet@example.com', description: 'More than 100 errors in 5 minutes', destinations: ['slack-ops'], trigger_condition: { period: 5, operator: '>=', threshold: 100, frequency: 1, silence: 10 }, query_condition: { type: 'sql', sql: "SELECT count(*) FROM default WHERE level = 'error'" }, last_triggered_at: US('2026-12-26T09:00:00Z') }];
  const functions = [{ name: 'parse_json', function: '. = parse_json!(.log)', params: 'row', numArgs: 1, transType: 0 }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${EMAIL}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { code: 401, message: 'Unauthorized Access' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 503, message: 'busy' } };
    switch (req.path) {
      case '/api/organizations': return { json: { data: [{ id: 1, identifier: 'default', name: 'default', user_email: 'inlet@example.com', type: 'default' }, { id: 2, identifier: 'prod', name: 'Production', user_email: 'inlet@example.com', type: 'custom' }] } };
      case '/api/prod/streams': return req.query.get('fetchSchema') === 'false' ? { json: { list: streams } } : { status: 400, json: { code: 400, message: 'schema too big' } };
      case '/api/prod/users': return { json: { data: users } };
      case '/api/prod/alerts': return { json: { list: alerts } };
      case '/api/prod/functions': return { json: { list: functions } };
      default: return { status: 404, json: { code: 404, message: 'Not Found' } };
    }
  };
  const advance = () => { streams[0].stats.doc_num = 125000; streams[0].stats.doc_time_max = US('2026-12-28T10:00:00Z'); streams.push(stream('nginx', 'logs', 10)); alerts[0].enabled = false; users.pop(); };
  return { handler, email: EMAIL, password: PASSWORD, advance };
};

module.exports = { createOpenObserveApi, ORIGIN };
