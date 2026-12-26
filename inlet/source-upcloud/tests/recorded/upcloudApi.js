'use strict';
// Recorded UpCloud API 1.3 for the tests, written by hand in the shape of
// UpCloud's API documentation (developers.upcloud.com); NOT captured from a
// real account. Every name and address in it is made up.
//
// Bearer token (ucat_…) or Basic sign-in. Lists are wrapped twice
// ({ servers: { server: [] } }) and some take limit/offset. Errors are
// { error: { error_code, error_message } }.

const ORIGIN = 'https://api.upcloud.com';
const TOKEN = 'ucat_recorded';
const USER = 'api-reader';
const PASS = 'pw';

const createUpcloudApi = () => {
  let calls = 0;
  const server = (k) => ({ uuid: `00${k}-srv`, hostname: `web${k}.example.com`, title: `Web ${k}`, zone: k % 2 ? 'fi-hel1' : 'de-fra1', state: k === 3 ? 'stopped' : 'started', plan: '1xCPU-2GB', core_number: '1', memory_amount: '2048', license: 0, plan_ipv4_bytes: '0', plan_ipv6_bytes: '0', tags: { tag: k === 1 ? ['prod'] : [] }, labels: { label: [{ key: 'env', value: 'prod' }] } });
  const servers = Array.from({ length: 130 }, (_, k) => server(k + 1));
  const storages = [{ access: 'private', encrypted: 'no', created: '2026-09-01T10:00:00Z', labels: { label: [] }, license: 0, size: 25, state: 'online', tier: 'maxiops', title: 'Web 1 disk', type: 'normal', uuid: '01-disk', zone: 'fi-hel1' }, { access: 'private', encrypted: 'yes', created: '2026-09-02T10:00:00Z', labels: { label: [] }, license: 0, size: 25, state: 'online', tier: 'maxiops', title: 'Backup', type: 'backup', uuid: '02-bak', zone: 'fi-hel1' }];
  const handler = (req) => {
    const basic = `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`;
    if (req.headers.authorization !== `Bearer ${TOKEN}` && req.headers.authorization !== basic) return { status: 401, json: { error: { error_code: 'AUTHENTICATION_FAILED', error_message: 'Authentication failed using the given username and password.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { error_code: 'TOO_MANY_REQUESTS', error_message: 'Too many requests.' } } };
    const lim = Number(req.query.get('limit') || 25);
    const off = Number(req.query.get('offset') || 0);
    if (req.path === '/1.3/account') return { json: { account: { credits: 9972.2324, username: USER, resource_limits: { cores: 100 } } } };
    if (req.path === '/1.3/zone') return { json: { zones: { zone: [{ id: 'fi-hel1', description: 'Helsinki #1', public: 'yes' }, { id: 'de-fra1', description: 'Frankfurt #1', public: 'yes' }] } } };
    if (req.path === '/1.3/server') return { json: { servers: { server: servers.slice(off, off + lim) } } };
    if (req.path === '/1.3/storage/private') return { json: { storages: { storage: storages.slice(off, off + lim) } } };
    if (req.path === '/1.3/ip_address') return { json: { ip_addresses: { ip_address: [{ access: 'public', address: '203.0.113.10', family: 'IPv4', ptr_record: 'web1.example.com', server: '001-srv', mac: 'ee:1b:db:ca:61:ee', floating: 'no', part_of_plan: 'yes', zone: 'fi-hel1' }] } } };
    if (req.path === '/1.3/network') return { json: { networks: { network: [{ uuid: '03-net', name: 'Private', type: 'private', zone: 'fi-hel1', ip_networks: { ip_network: [{ address: '10.0.0.0/24', family: 'IPv4', dhcp: 'yes' }] }, servers: { server: [{ uuid: '001-srv', title: 'Web 1' }] }, labels: { label: [] } }] } } };
    return { status: 404, json: { error: { error_code: 'NOT_FOUND', error_message: 'Not found.' } } };
  };
  const advance = () => { servers[2] = { ...servers[2], state: 'started' }; servers.push(server(131)); };
  return { handler, token: TOKEN, user: USER, pass: PASS, advance };
};

module.exports = { createUpcloudApi, ORIGIN };
