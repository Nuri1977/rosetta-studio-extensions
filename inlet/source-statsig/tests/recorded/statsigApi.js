'use strict';
// Recorded Statsig Console API for the tests, written by hand in the shape of
// Statsig's Console API reference (docs.statsig.com/console-api); NOT
// captured from a real project. Every name in it is made up.
//
// Key in the STATSIG-API-KEY header. Lists answer { message, data,
// pagination: { itemsPerPage, pageNumber, totalItems, nextPage, previousPage } }
// and take page and limit. Times are Unix milliseconds. Errors are
// { status, message }; one 429.

const ORIGIN = 'https://statsigapi.net';
const KEY = 'console-recorded';
const HOUR = 3600 * 1000;

const createStatsigApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const who = (t) => ({ creatorName: 'Robin Example', lastModifierName: 'Robin Example', createdTime: t, lastModifiedTime: t });
  const gate = (k) => ({ id: `gate_${k}`, name: `gate_${k}`, description: '', idType: 'userID', isEnabled: k % 9 !== 0, status: k % 9 ? 'In Progress' : 'Disabled', type: 'TEMPORARY', rules: [{ name: 'Everyone', passPercentage: k % 2 ? 100 : 50, conditions: [{ type: 'public' }] }], tags: [], ...who(T0 + k * HOUR) });
  const gates = Array.from({ length: 230 }, (_, k) => gate(k));
  const experiments = [{ id: 'checkout_button', name: 'checkout_button', description: '', hypothesis: 'Blue sells more', idType: 'userID', status: 'active', layerID: 'layer_main', allocation: 50, startTime: T0, endTime: null, decisionReason: null, groups: [{ name: 'Control', size: 50 }, { name: 'Blue', size: 50 }], primaryMetrics: [{ name: 'purchase', type: 'event_count' }], tags: [], ...who(T0) }];
  const configs = [{ id: 'banner', name: 'banner', description: '', idType: 'userID', isEnabled: true, defaultValue: { text: 'Hello' }, rules: [], tags: [], ...who(T0) }];
  const segments = [{ id: 'staff', name: 'staff', description: '', idType: 'userID', type: 'id_list', count: 12, tags: [], ...who(T0) }];
  const layers = [{ id: 'layer_main', name: 'layer_main', description: '', idType: 'userID', parameters: [{ name: 'color', type: 'string', defaultValue: 'grey' }], experiments: ['checkout_button'], tags: [], ...who(T0) }];
  const list = (path, rows, q) => {
    const limit = Number(q.get('limit') || 100);
    const p = Number(q.get('page') || 1);
    const more = p * limit < rows.length;
    return { json: { message: 'listed', data: rows.slice((p - 1) * limit, p * limit), pagination: { itemsPerPage: limit, pageNumber: p, totalItems: rows.length, nextPage: more ? `${path}?page=${p + 1}&limit=${limit}` : null, previousPage: p > 1 ? `${path}?page=${p - 1}&limit=${limit}` : null } } };
  };
  const handler = (req) => {
    if (req.headers['statsig-api-key'] !== KEY) return { status: 401, json: { status: 401, message: 'Invalid API key provided' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too many requests' } };
    const routes = { gates, experiments, dynamic_configs: configs, segments, layers };
    const m = req.path.match(/^\/console\/v1\/([a-z_]+)$/);
    if (m && routes[m[1]]) return list(req.path, routes[m[1]], req.query);
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  return { handler, advance: () => gates.push(gate(230)) };
};

module.exports = { createStatsigApi, ORIGIN };
