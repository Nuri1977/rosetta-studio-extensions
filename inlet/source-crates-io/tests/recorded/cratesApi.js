'use strict';
// Recorded crates.io API for the tests, written by hand in the shape of its
// documentation (crates.io/data-access and the API's own answers as
// documented); NOT captured from the real API. The crates, versions and
// counts in it are made up.
//
// No key; a user agent is required. /api/v1/crates/<name> answers
// { crate, versions, keywords, categories }; /versions takes per_page and
// page and answers { versions, meta: { total, next_page } } with next_page as
// a query ("?page=2&per_page=100") or null; /downloads answers the last 90
// days per version in { version_downloads: [{ version, downloads, date }] }.
// An unknown crate is HTTP 404 { errors: [{ detail }] }.

const ORIGIN = 'https://crates.io';

const createCratesApi = () => {
  let last = '2026-12-23';
  let calls = 0;
  const vs = { serde: Array.from({ length: 101 }, (_, i) => [`1.0.${i}`, 100 + i]), tokio: [['1.40.0', 201]] };
  const downloaded = [101, 102, 103, 201];
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { errors: [{ detail: 'You have published too many requests' }] } };
    if (!/^RosettaInlet\//.test(req.headers['user-agent'] || '')) return { status: 403, json: { errors: [{ detail: 'We require that all requests include a User-Agent header.' }] } };
    const m = /^\/api\/v1\/crates\/([a-z0-9_-]+)(\/versions|\/downloads)?$/.exec(req.path);
    if (!m) return { status: 404, json: { errors: [{ detail: 'Not Found' }] } };
    const list = vs[m[1]];
    if (!list) return { status: 404, json: { errors: [{ detail: `crate \`${m[1]}\` does not exist` }] } };
    if (!m[2]) return { json: { crate: { id: m[1], name: m[1], description: `The ${m[1]} crate`, homepage: null, documentation: `https://docs.rs/${m[1]}`, repository: `https://github.com/example/${m[1]}`, downloads: 500000000, recent_downloads: 60000000, max_version: list[list.length - 1][0], max_stable_version: list[list.length - 1][0], newest_version: list[list.length - 1][0], keywords: ['serialization'], categories: ['encoding'], created_at: '2014-12-05T20:20:39.487502Z', updated_at: '2026-12-20T10:00:00.000000Z', exact_match: false }, versions: list.map(([, id]) => id), keywords: [], categories: [] } };
    if (m[2] === '/versions') {
      const size = Number(q.get('per_page') || 10); const page = Number(q.get('page') || 1);
      const rows = list.slice((page - 1) * size, page * size);
      const more = page * size < list.length;
      return { json: { versions: rows.map(([num, id], i) => ({ id, crate: m[1], num, dl_path: `/api/v1/crates/${m[1]}/${num}/download`, created_at: new Date(Date.UTC(2025, 0, 1) + (id % 100) * 86400000).toISOString(), updated_at: new Date(Date.UTC(2025, 0, 1) + (id % 100) * 86400000).toISOString(), downloads: 1000 * (i + 1), features: { default: ['std'] }, yanked: num === '1.0.1', yank_message: num === '1.0.1' ? 'broken build' : null, license: 'MIT OR Apache-2.0', crate_size: 75000 + i, published_by: { id: 1, login: 'alice', name: 'Alice', avatar: null, url: 'https://github.com/alice' }, rust_version: '1.61', edition: '2021', checksum: `abc${id}` })), meta: { total: list.length, next_page: more ? `?page=${page + 1}&per_page=${size}` : null } } };
    }
    const days = [];
    for (let t = Date.UTC(2026, 11, 18); t <= Date.parse(`${last}T00:00:00Z`); t += 86400000) days.push(new Date(t).toISOString().slice(0, 10));
    return { json: { version_downloads: list.filter(([, id]) => downloaded.includes(id)).flatMap(([, id]) => days.map((date, i) => ({ version: id, downloads: 100 + i, date }))), meta: { extra_downloads: [] } } };
  };
  return { handler, advance: () => { last = '2026-12-26'; } };
};

module.exports = { createCratesApi, ORIGIN };
