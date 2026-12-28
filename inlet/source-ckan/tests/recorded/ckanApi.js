'use strict';
// Recorded CKAN Action API for the tests, written by hand in the shape of the
// documented API (docs.ckan.org, API guide: status_show, package_search with
// fq and sort, organization_list and group_list with all_fields); NOT captured
// from a real portal. Every dataset, file and organization in it is made up.

const ORIGIN = 'https://ckan.example.org';
const BASE = '/catalog/api/3/action';
const ok = (result) => ({ json: { help: `${ORIGIN}${BASE}/help_show`, success: true, result } });
const pkg = (n, modified, files = 1) => ({ id: `pkg-${n}`, name: `dataset-${n}`, title: `Dataset ${n}`, notes: 'Made-up data', state: 'active', private: false, type: 'dataset', license_id: 'cc-by', author: 'Demo Office', maintainer: null, version: '1.0', url: '', num_resources: files, num_tags: 1, owner_org: 'org-1', organization: { id: 'org-1', name: 'demo-office' }, tags: [{ name: 'demo' }], groups: [], extras: [], metadata_created: '2026-11-01T08:00:00.000000', metadata_modified: modified,
  resources: Array.from({ length: files }, (_, i) => ({ id: `res-${n}-${i + 1}`, package_id: `pkg-${n}`, name: `File ${i + 1}`, description: '', format: 'CSV', mimetype: 'text/csv', url: `https://files.example.org/${n}-${i + 1}.csv`, size: 1024 * (i + 1), state: 'active', position: i, url_type: null, created: '2026-11-01T08:00:00.000000', last_modified: null })) });

const createCkanApi = () => {
  let pkgs = [pkg(1, '2026-11-15T10:00:00.000000'), pkg(2, '2026-12-03T09:30:00.123456', 2), pkg(3, '2026-12-12T16:45:00.000000')];
  const handler = (req) => {
    if (!req.path.startsWith(BASE)) return { status: 404, text: '<html>Not Found</html>' };
    const action = req.path.slice(BASE.length + 1);
    const off = (k) => Number(req.query.get(k) || 0);
    if (action === 'status_show') return ok({ site_title: 'Demo Open Data', ckan_version: '2.11.1', site_url: ORIGIN });
    if (action === 'package_search') {
      if (req.query.get('q') !== '*:*') return { status: 409, json: { success: false, error: { message: 'bad q' } } };
      const fq = req.query.get('fq'); const m = fq && fq.match(/^metadata_modified:\[(\S+) TO \*\]$/);
      if (fq && !m) return { status: 409, json: { success: false, error: { message: `bad fq ${fq}` } } };
      const from = m ? Date.parse(m[1]) : -Infinity;
      const all = pkgs.filter((p) => Date.parse(`${p.metadata_modified.slice(0, 23)}Z`) >= from).sort((a, b) => a.metadata_modified.localeCompare(b.metadata_modified));
      return ok({ count: all.length, results: all.slice(off('start'), off('start') + Number(req.query.get('rows'))) });
    }
    if (action === 'organization_list') return ok([{ id: 'org-1', name: 'demo-office', title: 'Demo Office', description: '', state: 'active', approval_status: 'approved', package_count: pkgs.length, image_url: '', created: '2024-01-01T00:00:00.000000' }].slice(off('offset')));
    if (action === 'group_list') return ok([{ id: 'grp-1', name: 'transport', title: 'Transport', description: '', state: 'active', package_count: 1, image_url: '', created: '2024-02-01T00:00:00.000000' }, { id: 'grp-2', name: 'health', title: 'Health', description: '', state: 'active', package_count: 0, image_url: '', created: '2024-02-01T00:00:00.000000' }].slice(off('offset')));
    return { status: 400, json: { success: false, error: { message: `Bad request - Action name not known: ${action}` } } };
  };
  return { handler, advance: () => { pkgs = pkgs.map((p) => (p.id === 'pkg-1' ? { ...pkg(1, '2026-12-20T11:00:00.000000', 2), title: 'Dataset 1 (revised)' } : p)); pkgs.push(pkg(4, '2026-12-22T07:00:00.000000')); } };
};

module.exports = { createCkanApi, ORIGIN, BASE };
