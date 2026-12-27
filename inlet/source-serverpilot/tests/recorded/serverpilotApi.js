'use strict';
// Recorded ServerPilot API for the tests, written by hand in the shape of
// ServerPilot's API reference (github.com/ServerPilot/API); NOT captured from
// a real account. Every name in it is made up.
//
// HTTP Basic with the client ID and API key on https://api.serverpilot.io/v1.
// Lists answer { data: [...] } with no paging; times are Unix seconds.
// Errors are { error: { message } }; one 429 on the way.

const ORIGIN = 'https://api.serverpilot.io';
const ID = 'cid_recorded';
const KEY = 'serverpilot_recorded_key';
const DAY = 86400;

const createServerPilotApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 90 * DAY;
  const servers = [
    { id: 'srv1', name: 'web-1', autoupdates: true, firewall: true, deny_unknown_domains: false, lastaddress: '203.0.113.10', lastconn: T0 + 89 * DAY, datecreated: T0, created: T0, available_runtimes: ['php8.2', 'php8.3'] },
    { id: 'srv2', name: 'web-2', autoupdates: false, firewall: true, deny_unknown_domains: true, lastaddress: '203.0.113.11', lastconn: T0 + 88 * DAY, datecreated: T0 + DAY, created: T0 + DAY, available_runtimes: ['php8.3'] },
  ];
  const sysusers = [{ id: 'u1', name: 'serverpilot', serverid: 'srv1' }, { id: 'u2', name: 'shop', serverid: 'srv2' }];
  const apps = [];
  const addApp = (k) => apps.push({ id: `app${k}`, name: `site${k}`, sysuserid: k % 2 ? 'u1' : 'u2', serverid: k % 2 ? 'srv1' : 'srv2', runtime: 'php8.3', domains: [`site${k}.example.com`, `www.site${k}.example.com`], ssl: k === 1 ? { key: '...', cert: '...', cacerts: null, auto: true, force: true } : null, autossl: { available: true, domains: [`site${k}.example.com`] }, datecreated: T0 + k * DAY });
  for (let k = 1; k <= 5; k += 1) addApp(k);
  const dbs = [{ id: 'db1', name: 'site1_wp', appid: 'app1', serverid: 'srv1', user: { id: 'dbu1', name: 'site1' } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${KEY}`).toString('base64')}`) return { status: 401, json: { error: { message: 'Invalid credentials.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Rate limit exceeded.' } } };
    const lists = { '/v1/servers': servers, '/v1/sysusers': sysusers, '/v1/apps': apps, '/v1/dbs': dbs };
    if (lists[req.path]) return { json: { data: lists[req.path] } };
    return { status: 404, json: { error: { message: 'Not found.' } } };
  };
  return { id: ID, key: KEY, handler, advance: () => addApp(6) };
};

module.exports = { createServerPilotApi, ORIGIN };
