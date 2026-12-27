'use strict';
// Recorded Cloudsmith API v1 for the tests, written by hand in the shape of
// Cloudsmith's API documentation (help.cloudsmith.io/reference); NOT captured
// from a real workspace. Every name and checksum in it is made up.
//
// X-Api-Key: <key>. Lists are plain JSON arrays, paged with page and
// page_size; packages take a search query such as uploaded:>2026-01-01.
// Errors are { detail }.

const ORIGIN = 'https://api.cloudsmith.io';
const KEY = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';
const HOUR = 3600 * 1000;

const createCloudsmithApi = () => {
  let calls = 0;
  const T0 = Date.now() - 50 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const repos = ['npm-internal', 'docker-prod'].map((slug, k) => ({ slug, slug_perm: `rp${k}`, name: slug, description: '', repository_type_str: 'Private', storage_region: 'default', created_at: iso(T0), package_count: k ? 3 : 130, package_group_count: 2, size: 1048576, num_downloads: 42, is_open_source: false, is_private: true }));
  const pkgs = {
    'npm-internal': Array.from({ length: 130 }, (_, k) => ({ slug_perm: `pk${k}`, repository: 'npm-internal', name: '@acme/ui', version: `1.0.${k}`, format: 'npm', filename: `ui-1.0.${k}.tgz`, status_str: 'Completed', is_quarantined: false, size: 2048, downloads: k, checksum_sha256: `${k}`.padStart(64, '0'), uploader: 'ci-bot', uploaded_at: iso(T0 + k * HOUR), tags: { version: ['latest'] } })),
    'docker-prod': Array.from({ length: 3 }, (_, k) => ({ slug_perm: `dk${k}`, repository: 'docker-prod', name: 'api', version: `sha-${k}`, format: 'docker', filename: null, status_str: k === 2 ? 'Quarantined' : 'Completed', is_quarantined: k === 2, size: 90000000, downloads: 3, checksum_sha256: 'f'.repeat(64), uploader: 'ci-bot', uploaded_at: iso(T0 + (k + 140) * HOUR), tags: {} })),
  };
  const data = {
    members: [1, 2].map((k) => ({ user_id: `u${k}`, user: `user-${k}`, user_name: `User ${k}`, email: `u${k}@example.com`, role: k === 1 ? 'Owner' : 'Member', is_active: true, has_two_factor: k === 1, joined_at: iso(T0), last_login_at: iso(T0 + HOUR) })),
    teams: [{ slug_perm: 't1', slug: 'devs', name: 'Devs', description: '', visibility: 'Visible' }],
  };
  const page = (req, all) => {
    const size = Math.min(Number(req.query.get('page_size') || 30), 500);
    const p = Number(req.query.get('page') || 1);
    if ((p - 1) * size >= all.length && p > 1) return { status: 404, json: { detail: 'Invalid page.' } };
    return { json: all.slice((p - 1) * size, p * size) };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { detail: 'Invalid API key.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/v1/orgs/acme/') return { json: { slug: 'acme', slug_perm: 'org1', name: 'Acme' } };
    if (req.path === '/v1/repos/acme/') return page(req, repos);
    if (req.path === '/v1/orgs/acme/members/') return page(req, data.members);
    if (req.path === '/v1/orgs/acme/teams/') return page(req, data.teams);
    const m = req.path.match(/^\/v1\/packages\/acme\/([\w-]+)\/$/);
    if (m && pkgs[m[1]]) {
      let all = pkgs[m[1]];
      const since = (req.query.get('query') || '').match(/^uploaded:>(\d{4}-\d\d-\d\d)$/);
      if (since) all = all.filter((p) => p.uploaded_at.slice(0, 10) > since[1] || p.uploaded_at.slice(0, 10) === since[1]);
      return page(req, all);
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    pkgs['docker-prod'].push({ ...pkgs['docker-prod'][0], slug_perm: 'dk9', version: 'sha-9', uploaded_at: iso(Date.now()) });
    data.teams.push({ slug_perm: 't2', slug: 'ops', name: 'Ops', description: '', visibility: 'Hidden' });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createCloudsmithApi, ORIGIN };
