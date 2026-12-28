'use strict';
// Recorded Hex.pm API for the tests, written by hand in the shape of its
// documentation (github.com/hexpm/specifications, apiary docs at
// docs.hexpm.apiary.io); NOT captured from the real API. Every package,
// release and owner in it is made up.
//
// /api/packages/<name> answers the package document; /api/packages/<name>/
// owners a list of { username, email, url, level }. An unknown package is
// HTTP 404 { status: 404, message: "Page not found" }; a refused key 401.

const ORIGIN = 'https://hex.pm';

const createHexPmApi = () => {
  const rels = { plume: [['0.9.0', '2025-03-01'], ['1.0.0', '2025-08-01'], ['1.1.0', '2026-02-01']], quill: [['0.1.0', '2026-06-01']] };
  const doc = (name) => {
    const list = rels[name];
    return { name, html_url: `https://hex.pm/packages/${name}`, docs_html_url: `https://hexdocs.pm/${name}/`, url: `https://hex.pm/api/packages/${name}`, repository: 'hexpm',
      meta: { description: `The ${name} package`, licenses: ['Apache-2.0'], links: { GitHub: `https://example.org/${name}` }, maintainers: [] },
      downloads: { all: 5000, recent: 900, week: 70, day: 10 }, inserted_at: '2025-03-01T10:00:00.000000Z', updated_at: `${list[list.length - 1][1]}T10:00:00.000000Z`,
      latest_version: list[list.length - 1][0], latest_stable_version: list[list.length - 1][0],
      releases: list.map(([version, day]) => ({ version, url: `https://hex.pm/api/packages/${name}/releases/${version}`, has_docs: version !== '0.9.0', inserted_at: `${day}T10:00:00.000000Z` })).reverse(),
      retirements: name === 'plume' ? { '0.9.0': { reason: 'security', message: 'Use 1.0.0' } } : {} };
  };
  const handler = (req) => {
    if (req.headers.authorization === 'bad') return { status: 401, json: { status: 401, message: 'invalid API key' } };
    const m = /^\/api\/packages\/([^/]+)(\/owners)?$/.exec(req.path);
    if (!m || !rels[m[1]]) return { status: 404, json: { status: 404, message: 'Page not found' } };
    if (m[2]) return { json: [{ username: `${m[1]}-dev`, email: 'dev@example.com', url: `https://hex.pm/api/users/${m[1]}-dev`, level: 'full' }] };
    return { json: doc(m[1]) };
  };
  return { handler, advance: () => { rels.plume.push(['1.2.0', '2026-12-27']); } };
};

module.exports = { createHexPmApi, ORIGIN };
