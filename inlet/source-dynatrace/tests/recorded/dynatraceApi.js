'use strict';
// Recorded Dynatrace Environment API v2 for the tests, written by hand in the
// shape of Dynatrace's API documentation; NOT captured from a real
// environment. Every host and problem in it is made up.
//
// Authorization: Api-Token <token>. Lists take pageSize and answer with
// nextPageKey; a request that sends nextPageKey must send nothing else (400
// otherwise). Times are Unix milliseconds, endTime -1 while open; errors are
// { error: { code, message } }.

const ORIGIN = 'https://abc12345.live.dynatrace.example';
const TOKEN = 'dt0c01.RECORDED.TOKEN';
const T0 = Date.parse('2026-12-01T00:00:00Z');

const createDynatraceApi = () => {
  let calls = 0;
  const froms = [];
  const problem = (k, open = false) => ({ problemId: `-${1000 + k}_V2`, displayId: `P-${2600 + k}`, title: k % 2 ? 'Response time degradation' : 'Host unavailable', impactLevel: k % 2 ? 'SERVICES' : 'INFRASTRUCTURE', severityLevel: k % 2 ? 'PERFORMANCE' : 'AVAILABILITY', status: open ? 'OPEN' : 'CLOSED', startTime: T0 + k * 3600000, endTime: open ? -1 : T0 + k * 3600000 + 600000, rootCauseEntity: null, affectedEntities: [{ entityId: { id: `HOST-${k}`, type: 'HOST' }, name: `host-${k}` }], impactedEntities: [], managementZones: [{ id: '1', name: 'prod' }], entityTags: [], problemFilters: [], evidenceDetails: { totalCount: 1, details: [] } });
  const problems = Array.from({ length: 120 }, (_, i) => problem(i + 1, i === 119));
  const event = (k) => ({ eventId: `ev-${k}`, eventType: 'CUSTOM_DEPLOYMENT', title: `Deploy ${k}`, status: 'CLOSED', startTime: T0 + k * 1800000, endTime: T0 + k * 1800000 + 1000, entityId: { entityId: { id: `SERVICE-${k % 4}`, type: 'SERVICE' }, name: `svc-${k % 4}` }, correlationId: 'c', underMaintenance: false, managementZones: [], properties: [{ key: 'version', value: `1.${k}` }] });
  const events = Array.from({ length: 40 }, (_, i) => event(i + 1));
  const audit = Array.from({ length: 25 }, (_, i) => ({ logId: `log-${i + 1}`, eventType: 'UPDATE', category: 'CONFIG', entityId: 'builtin:alerting.profile', environmentId: 'abc12345', user: 'ops@example.com', userType: 'USER_NAME', userOrigin: 'webui', timestamp: T0 + (i + 1) * 7200000, success: true, message: null, patch: [{ op: 'replace', path: '/name' }] }));
  const ent = (type, k) => ({ entityId: `${type}-${String(k).padStart(16, '0')}`, displayName: `${type.toLowerCase()}-${k}`, type, firstSeenTms: T0 - 86400000 * k, lastSeenTms: T0 + 86400000, properties: { osType: 'LINUX' }, tags: [{ context: 'CONTEXTLESS', key: 'env', value: 'prod' }], managementZones: [{ id: '1', name: 'prod' }] });
  const hosts = Array.from({ length: 620 }, (_, i) => ent('HOST', i + 1));
  const services = Array.from({ length: 12 }, (_, i) => ent('SERVICE', i + 1));
  const slos = [{ id: 'slo-1', name: 'Checkout availability', description: '', enabled: true, status: 'SUCCESS', target: 99.5, warning: 99.8, evaluatedPercentage: 99.93, errorBudget: 86.0, timeframe: '-1w', evaluationType: 'AGGREGATE', metricExpression: '(100)*(builtin:service.errors.server.successCount)', filter: 'type("SERVICE")', error: 'NONE' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Api-Token ${TOKEN}`) return { status: 401, json: { error: { code: 401, message: 'Token Authentication failed' } } };
    calls += 1;
    if (calls === 4) return { status: 503, headers: { 'retry-after': '1' }, json: { error: { code: 503, message: 'Service unavailable' } } };
    const key = req.query.get('nextPageKey');
    if (key && [...req.query.keys()].length > 1) return { status: 400, json: { error: { code: 400, message: 'Constraints violated: nextPageKey must be the only query parameter.' } } };
    const st = key ? JSON.parse(Buffer.from(key, 'base64')) : { from: req.query.get('from'), size: Number(req.query.get('pageSize') || 50), sel: req.query.get('entitySelector'), o: 0 };
    const page = (rows, field) => {
      const out = { totalCount: rows.length, pageSize: st.size, [field]: rows.slice(st.o, st.o + st.size) };
      if (st.o + st.size < rows.length) out.nextPageKey = Buffer.from(JSON.stringify({ ...st, o: st.o + st.size })).toString('base64');
      return { json: out };
    };
    const since = (rows, f) => { if (!key) froms.push(st.from); return rows.filter((r) => !st.from || st.from.startsWith('now') || r[f] >= Date.parse(st.from)); };
    switch (req.path) {
      case '/api/v2/problems': return page(since(problems, 'startTime'), 'problems');
      case '/api/v2/events': return page(since(events, 'startTime'), 'events');
      case '/api/v2/auditlogs': return page(since(audit, 'timestamp'), 'auditLogs');
      case '/api/v2/entities': return page(st.sel === 'type("HOST")' ? hosts : st.sel === 'type("SERVICE")' ? services : [], 'entities');
      case '/api/v2/slo': return page(slos, 'slo');
      default: return { status: 404, json: { error: { code: 404, message: 'Not found' } } };
    }
  };
  const advance = () => { problems[119] = problem(120); problems.push(problem(121, true)); audit.push({ ...audit[24], logId: 'log-26', timestamp: audit[24].timestamp + 1000 }); slos[0].status = 'WARNING'; };
  return { handler, token: TOKEN, advance, froms };
};

module.exports = { createDynatraceApi, ORIGIN };
