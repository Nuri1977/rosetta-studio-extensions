'use strict';
// Recorded Checkmk REST API 1.0 for the tests, written by hand in the shape of
// Checkmk's API documentation (docs.checkmk.com, REST API, and the site's own
// /check_mk/api/doc); NOT captured from a real site. Every host in it is made
// up.
//
// Authorization: Bearer <automation user> <secret>. Collections answer
// { links, id, domainType, value: [{ id, title, extensions }] }, whole.
// Monitoring lists return only the columns asked for (columns=…, repeated).

const ORIGIN = 'https://monitor.example.com';
const SITE = '/mysite';
const USER = 'automation';
const SECRET = 'cmk_recorded_secret';

const createCheckmkApi = () => {
  let calls = 0;
  const base = `${SITE}/check_mk/api/1.0`;
  const hostCfg = (k, folder) => ({ domainType: 'host_config', id: `srv-${k}`, title: `srv-${k}`, extensions: { folder, is_cluster: false, is_offline: false, attributes: { alias: `Server ${k}`, ipaddress: `10.1.0.${k}`, labels: { env: k === 1 ? 'prod' : 'test' } } } });
  const hostsCfg = [hostCfg(1, '/linux'), hostCfg(2, '/linux')];
  const hostState = (k, state) => ({ name: `srv-${k}`, address: `10.1.0.${k}`, state, state_type: 1, plugin_output: state ? 'CRIT - 10.1.0.2: rta nan' : 'OK - 10.1.0.1: rta 0.1ms', last_check: 1798699000, last_state_change: 1798600000, acknowledged: 0, scheduled_downtime_depth: 0, num_services: 2 });
  const hostStates = [hostState(1, 0), hostState(2, 1)];
  const svc = (h, d, state) => ({ host_name: h, description: d, state, state_type: 1, plugin_output: `${d}: ${state ? 'CRIT' : 'OK'}`, last_check: 1798699100, last_state_change: 1798600100, acknowledged: 0, scheduled_downtime_depth: 0, check_command: `check_mk-${d.toLowerCase()}` });
  const svcs = [svc('srv-1', 'CPU load', 0), svc('srv-1', 'Memory', 0), svc('srv-2', 'CPU load', 2), svc('srv-2', 'Memory', 1)];
  const pick = (row, cols) => Object.fromEntries(cols.map((c) => [c, row[c]]));
  const coll = (domainType, value) => ({ json: { links: [], id: domainType, domainType, value } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${USER} ${SECRET}`) return { status: 401, json: { title: 'Unauthorized', status: 401, detail: 'You need to be authenticated to use the REST API.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { title: 'Service Unavailable', status: 503 } };
    const p = req.path.startsWith(base) ? req.path.slice(base.length) : null;
    if (p === '/version') return { json: { site: 'mysite', group: 'mysite', rest_api: { revision: '0' }, versions: { checkmk: '2.3.0p20' }, edition: 'cre', demo: false } };
    if (p === '/domain-types/host_config/collections/all') return coll('host_config', hostsCfg);
    if (p === '/domain-types/folder_config/collections/all') return coll('folder_config', [{ domainType: 'folder_config', id: '~linux', title: 'Linux', extensions: { path: '/linux', attributes: { tag_criticality: 'prod' } } }]);
    if (p === '/domain-types/host_group_config/collections/all') return coll('host_group_config', [{ domainType: 'host_group_config', id: 'web', title: 'Web servers', extensions: { name: 'web', alias: 'Web servers' } }]);
    const cols = req.query.getAll('columns');
    if (p === '/domain-types/host/collections/all') return coll('host', hostStates.map((h) => ({ domainType: 'host', id: h.name, title: h.name, extensions: pick(h, cols.length ? cols : ['name']) })));
    if (p === '/domain-types/service/collections/all') return coll('service', svcs.map((s) => ({ domainType: 'service', id: `${s.host_name}:${s.description}`, title: s.description, extensions: pick(s, cols.length ? cols : ['host_name', 'description']) })));
    return { status: 404, json: { title: 'Not Found', status: 404, detail: 'This resource does not exist.' } };
  };
  const advance = () => { hostsCfg.push(hostCfg(3, '/windows')); hostStates[1] = hostState(2, 0); hostStates.push(hostState(3, 0)); svcs.push(svc('srv-3', 'Uptime', 0)); };
  return { handler, user: USER, secret: SECRET, site: SITE, advance };
};

module.exports = { createCheckmkApi, ORIGIN };
