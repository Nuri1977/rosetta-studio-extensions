'use strict';
// Recorded Kibana REST API for the tests, written by hand in the shape of
// Kibana's API reference (status, spaces, saved objects _find, data views,
// alerting rules _find, connectors); NOT captured from a real instance.
// Every dashboard and rule in it is made up.
//
// Authorization: ApiKey <key> or Basic. A space is read under /s/<space>/;
// _find pages with page and per_page and answers { page, per_page, total, … }.

const ORIGIN = 'https://kibana.example.com';
const KEY = 'a2liX3JlY29yZGVkOmtleQ==';

const createKibanaApi = () => {
  let calls = 0;
  const obj = (type, k, extra = {}) => ({ type, id: `${type}-${k}`, namespaces: ['ops'], attributes: { title: `${type} ${k}`, description: k % 3 ? '' : 'Shared', ...extra }, references: [{ type: 'index-pattern', id: 'dv-1', name: 'kibanaSavedObjectMeta.searchSourceJSON.index' }], managed: false, version: `WzEwLDFd${k}`, created_at: '2026-12-01T10:00:00.000Z', updated_at: `2026-12-${String(10 + (k % 15)).padStart(2, '0')}T10:00:00.000Z`, coreMigrationVersion: '8.8.0' });
  const dashboards = Array.from({ length: 140 }, (_, i) => obj('dashboard', i + 1, { timeRestore: i % 2 === 0 }));
  const visualizations = [obj('visualization', 1, { visState: '{"title":"Errors","type":"line","params":{}}' }), obj('visualization', 2, { visState: '{"title":"Hosts","type":"table","params":{}}' })];
  const spaces = [{ id: 'default', name: 'Default', description: 'This is your default space!', color: '#00bfb3', initials: 'D', disabledFeatures: [], _reserved: true }, { id: 'ops', name: 'Ops', description: '', color: '#aa6556', initials: 'OP', disabledFeatures: ['ml'], solution: 'oblt' }];
  const dataViews = [{ id: 'dv-1', namespaces: ['ops'], title: 'logs-*', name: 'Logs', typeMeta: {} }];
  const rule = (k) => ({ id: `rule-${k}`, name: `Error rate ${k}`, rule_type_id: '.es-query', consumer: 'stackAlerts', enabled: true, tags: ['ops'], schedule: { interval: '1m' }, created_by: 'elastic', updated_by: 'elastic', created_at: '2026-12-02T10:00:00.000Z', updated_at: '2026-12-20T10:00:00.000Z', mute_all: false, next_run: '2026-12-27T10:31:00.000Z', execution_status: { status: 'ok', last_execution_date: '2026-12-27T10:30:00.000Z' }, last_run: { outcome: 'succeeded', alerts_count: { active: 0 } }, actions: [{ id: 'con-1', group: 'query matched', params: {} }], params: { esQuery: '{}' }, api_key_owner: 'elastic' });
  const rules = [rule(1), rule(2), rule(3)];
  const connectors = [{ id: 'con-1', name: 'Ops Slack', connector_type_id: '.slack', is_preconfigured: false, is_deprecated: false, is_system_action: false, is_missing_secrets: false, referenced_by_count: 3, config: {} }];
  const handler = (req) => {
    if (req.headers.authorization !== `ApiKey ${KEY}`) return { status: 401, json: { statusCode: 401, error: 'Unauthorized', message: '[security_exception]: unable to authenticate with provided credentials' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { statusCode: 503, error: 'Service Unavailable', message: 'busy' } };
    if (req.path === '/api/spaces/space') return { json: spaces };
    const m = req.path.match(/^\/s\/ops(\/.*)$/);
    if (!m) return { status: 404, json: { statusCode: 404, error: 'Not Found', message: 'Not Found' } };
    const pageNo = Number(req.query.get('page') || 1);
    const per = Number(req.query.get('per_page') || 20);
    const find = (rows, field) => ({ json: { page: pageNo, per_page: per, total: rows.length, [field]: rows.slice((pageNo - 1) * per, pageNo * per) } });
    switch (m[1]) {
      case '/api/status': return { json: { name: 'kibana-1', uuid: 'k1', version: { number: '8.17.0', build_flavor: 'default' }, status: { overall: { level: 'available' } } } };
      case '/api/saved_objects/_find': return find(req.query.get('type') === 'dashboard' ? dashboards : req.query.get('type') === 'visualization' ? visualizations : [], 'saved_objects');
      case '/api/data_views': return { json: { data_view: dataViews } };
      case '/api/alerting/rules/_find': return find(rules, 'data');
      case '/api/actions/connectors': return { json: connectors };
      default: return { status: 404, json: { statusCode: 404, error: 'Not Found', message: 'Not Found' } };
    }
  };
  const advance = () => { dashboards.push(obj('dashboard', 141)); rules[0].enabled = false; rules[0].execution_status = { status: 'error' }; connectors.push({ id: 'con-2', name: 'Pager', connector_type_id: '.pagerduty', is_preconfigured: false, is_deprecated: false, is_system_action: false, is_missing_secrets: true, referenced_by_count: 0 }); };
  return { handler, key: KEY, advance };
};

module.exports = { createKibanaApi, ORIGIN };
