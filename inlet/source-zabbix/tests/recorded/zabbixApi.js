'use strict';
// Recorded Zabbix JSON-RPC API for the tests, written by hand in the shape of
// Zabbix's API documentation (zabbix.com/documentation/current/en/manual/api);
// NOT captured from a real server. Every name, address and ID in it is made up.
//
// POST /api_jsonrpc.php with a Bearer API token. Errors come as HTTP 200 with
// { error }. Numbers and Unix times are text.

const ORIGIN = 'https://zabbix.example.com';
const TOKEN = 'zbx-recorded';

const createZabbixApi = () => {
  let calls = 0;
  const t = (day) => String(Date.UTC(2026, 11, day, 10) / 1000);
  const groups = [{ groupid: '2', name: 'Linux servers', flags: '0', uuid: 'dc579cd7a1a34222933f24f52a68bcd8' }];
  const hosts = [{ hostid: '10084', host: 'web-1', name: 'Web 1', description: '', status: '0', maintenance_status: '0', maintenanceid: '0', active_available: '1', proxyid: '0', monitored_by: '0', inventory_mode: '-1', flags: '0', hostgroups: [{ groupid: '2', name: 'Linux servers' }], interfaces: [{ interfaceid: '1', ip: '192.0.2.10', dns: '', port: '10050', type: '1', main: '1', available: '1' }], tags: [{ tag: 'env', value: 'prod' }] }];
  const triggers = [{ triggerid: '13491', description: 'High CPU on Web 1', expression: '{13491}>90', event_name: '', priority: '4', status: '0', value: '1', state: '0', error: '', lastchange: t(20), flags: '0', manual_close: '0', url: '', comments: '', hosts: [{ hostid: '10084' }], tags: [] }];
  const problems = [{ eventid: '5001', source: '0', object: '0', objectid: '13491', clock: t(20), ns: '0', r_eventid: '0', r_clock: '0', name: 'High CPU on Web 1', acknowledged: '0', severity: '4', suppressed: '0', opdata: '', tags: [] }];
  const ev = (k, day, value) => ({ eventid: String(k), source: '0', object: '0', objectid: '13491', clock: t(day), ns: '0', value: String(value), acknowledged: k === 1 ? '1' : '0', name: 'High CPU on Web 1', severity: '4', r_eventid: '0', c_eventid: '0', cause_eventid: '0', correlationid: '0', userid: '0', opdata: '', suppressed: '0', urls: [], tags: [] });
  const events = Array.from({ length: 1001 }, (_, k) => ev(k + 1, 1 + Math.floor(k / 100), k % 2));
  const maintenances = [{ maintenanceid: '3', name: 'Patch night', description: '', maintenance_type: '0', active_since: t(1), active_till: t(31), tags_evaltype: '0', hostgroups: [{ groupid: '2' }], hosts: [], timeperiods: [{ timeperiod_type: '0', start_date: t(24), period: '3600' }] }];
  const users = [{ userid: '1', username: 'Admin', name: 'Zabbix', surname: 'Administrator', roleid: '3', lang: 'default', timezone: 'default', autologout: '0' }];
  const res = (result) => ({ json: { jsonrpc: '2.0', result, id: 1 } });
  const handler = (req) => {
    if (req.method !== 'POST' || req.path !== '/api_jsonrpc.php') return { status: 404, text: 'Not Found' };
    const body = (req.body && typeof req.body === 'object') ? req.body : JSON.parse(req.text || '{}');
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { json: { jsonrpc: '2.0', error: { code: -32602, message: 'Invalid params.', data: 'Not authorized.' }, id: body.id } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    const p = body.params || {};
    switch (body.method) {
      case 'hostgroup.get': return res(p.limit ? groups.slice(0, p.limit) : groups);
      case 'host.get': return res(hosts);
      case 'trigger.get': return res(triggers);
      case 'problem.get': return res(problems);
      case 'maintenance.get': return res(maintenances);
      case 'user.get': return res(users);
      case 'event.get': {
        const from = Number(p.eventid_from || 0); const tf = Number(p.time_from || 0);
        return res(events.filter((e) => Number(e.eventid) >= from && Number(e.clock) >= tf).slice(0, p.limit));
      }
      default: return { json: { jsonrpc: '2.0', error: { code: -32601, message: 'Method not found.', data: `Incorrect API "${body.method}".` }, id: body.id } };
    }
  };
  const advance = () => { events.push(ev(1002, 21, 0)); problems.length = 0; };
  return { handler, key: TOKEN, advance };
};

module.exports = { createZabbixApi, ORIGIN };
