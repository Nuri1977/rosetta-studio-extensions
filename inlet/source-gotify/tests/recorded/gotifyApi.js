'use strict';
// Recorded Gotify REST API for the tests, written by hand in the shape of
// Gotify's API documentation (gotify.net/api-docs); NOT captured from a real
// server. Every name and address in it is made up.
//
// X-Gotify-Key header. Applications, clients and plugins are plain arrays;
// messages are { messages, paging: { size, since, limit, next } }, newest
// first, paged by since. Errors carry { error, errorCode, errorDescription };
// one 429.

const ORIGIN = 'https://push.example.com';
const TOKEN = 'Crecorded';
const HOUR = 3600 * 1000;

const createGotifyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const apps = [1, 2, 3].map((id) => ({ id, token: `Aapp${id}`, name: `App ${id}`, description: 'Backups', internal: false, image: 'image/image.jpeg', defaultPriority: 5, lastUsed: iso(T0) }));
  const clients = [{ id: 1, token: 'Crecorded', name: 'Phone', lastUsed: iso(T0) }, { id: 2, token: 'Cother', name: 'Rosetta Studio', lastUsed: null }];
  const plugins = [{ id: 1, name: 'Mail forward', token: 'Pmail', modulePath: 'example.net/mail', author: 'Ana', website: 'https://example.net', license: 'MIT', enabled: true, capabilities: ['webhook', 'displayer'] }];
  const msg = (id, k) => ({ id, appid: apps[id % 3].id, message: `Backup ${id} done`, title: 'Backup', priority: id % 8, extras: { 'client::display': { contentType: 'text/plain' } }, date: iso(T0 + k * HOUR) });
  const messages = Array.from({ length: 450 }, (_, k) => msg(k + 1, k + 1));
  const handler = (req) => {
    if (req.headers['x-gotify-key'] !== TOKEN) return { status: 401, json: { error: 'Unauthorized', errorCode: 401, errorDescription: 'you need to provide a valid access token or user credentials to access this api' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too Many Requests', errorCode: 429, errorDescription: 'slow down' } };
    if (req.path === '/current/user') return { json: { id: 1, name: 'ana', admin: true } };
    if (req.path === '/application') return { json: apps };
    if (req.path === '/client') return { json: clients };
    if (req.path === '/plugin') return { json: plugins };
    if (req.path === '/message') {
      const lim = Number(req.query.get('limit') || 100); const since = Number(req.query.get('since') || 0);
      const rows = [...messages].sort((a, b) => b.id - a.id).filter((m) => !since || m.id < since);
      const out = rows.slice(0, lim);
      const more = rows.length > lim;
      return { json: { messages: out, paging: { size: out.length, since: more ? out[out.length - 1].id : 0, limit: lim, next: more ? `${ORIGIN}/message?limit=${lim}&since=${out[out.length - 1].id}` : undefined } } };
    }
    return { status: 404, json: { error: 'Not Found', errorCode: 404, errorDescription: 'page not found' } };
  };
  const advance = () => {
    messages.push(msg(451, 0)); messages[450].date = iso(Date.now());
    clients[1] = { ...clients[1], lastUsed: iso(Date.now()) };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createGotifyApi, ORIGIN };
