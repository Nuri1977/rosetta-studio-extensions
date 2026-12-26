'use strict';
// Recorded GrowthBook API for the tests, written by hand in the shape of
// GrowthBook's REST API reference (docs.growthbook.io/api); NOT captured from
// a real organization. Every name in it is made up. Served at a made-up
// self-hosted address, to test the API host setting.
//
// Bearer secret key. Lists answer { <name>: [...], limit, offset, count,
// total, hasMore, nextOffset } and take limit (100 at most) and offset.
// Errors are { message }; one 429.

const ORIGIN = 'https://gb.example.com';
const AUTH = 'Bearer secret_recorded_key';
const HOUR = 3600 * 1000;

const createGrowthbookApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const feature = (k) => ({ id: `flag-${k}`, description: '', owner: 'robin@example.com', project: k % 2 ? 'prj_web' : '', valueType: k % 5 ? 'boolean' : 'string', defaultValue: k % 5 ? 'false' : 'blue', archived: k % 30 === 0, tags: k % 3 ? [] : ['checkout'], environments: { production: { enabled: true, rules: [] } }, dateCreated: iso(T0 + k * HOUR), dateUpdated: iso(T0 + k * HOUR) });
  const features = Array.from({ length: 230 }, (_, k) => feature(k));
  const experiments = Array.from({ length: 3 }, (_, k) => ({ id: `exp_${k}`, trackingKey: `exp-${k}`, name: `Test ${k}`, project: 'prj_web', hypothesis: '', description: '', owner: '', type: 'standard', status: k ? 'stopped' : 'running', archived: false, hashAttribute: 'id', tags: [], variations: [{ variationId: 'v0', key: '0', name: 'Control' }, { variationId: 'v1', key: '1', name: 'Blue' }], phases: [{ name: 'Main', coverage: 1 }], resultSummary: k ? { status: 'won', winner: 'v1' } : null, dateCreated: iso(T0), dateUpdated: iso(T0) }));
  const metrics = [{ id: 'met_1', name: 'Purchases', description: '', type: 'binomial', owner: '', datasourceId: 'ds_1', archived: false, tags: [], projects: [], dateCreated: iso(T0), dateUpdated: iso(T0) }];
  const projects = [{ id: 'prj_web', name: 'Web', description: '', dateCreated: iso(T0), dateUpdated: iso(T0) }];
  const environments = [{ id: 'production', description: '', toggleOnList: true, defaultState: true, projects: [] }, { id: 'dev', description: '', toggleOnList: true, defaultState: true, projects: [] }];
  const list = (key, rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const offset = Number(q.get('offset') || 0);
    const page = rows.slice(offset, offset + limit);
    const hasMore = offset + limit < rows.length;
    return { json: { [key]: page, limit, offset, count: page.length, total: rows.length, hasMore, nextOffset: hasMore ? offset + limit : null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const routes = { features, experiments, metrics, projects };
    if (req.path === '/api/v1/environments') return { json: { environments } };
    const m = req.path.match(/^\/api\/v1\/([a-z]+)$/);
    if (m && routes[m[1]]) return list(m[1], routes[m[1]], req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => features.push(feature(230)) };
};

module.exports = { createGrowthbookApi, ORIGIN };
