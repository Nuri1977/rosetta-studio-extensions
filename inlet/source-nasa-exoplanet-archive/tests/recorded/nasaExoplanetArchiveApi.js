'use strict';
// Recorded NASA Exoplanet Archive TAP service for the tests, written by hand in
// the shape of the documented service (exoplanetarchive.ipac.caltech.edu/TAP/sync
// with an ADQL query and format=json, which answers a JSON list of rows); NOT
// captured from the real service. Some values in it are made up.

const ORIGIN = 'https://exoplanetarchive.ipac.caltech.edu';
const planet = (pl_name, hostname, rowupdate, extra = {}) => ({ pl_name, hostname, sy_snum: 1, sy_pnum: 1, sy_mnum: 0, discoverymethod: 'Transit', disc_year: 2016, disc_facility: 'K2', pl_orbper: 2.4, pl_orbsmax: 0.03, pl_rade: 1.1, pl_bmasse: 1.3, pl_orbeccen: null, pl_eqt: 1100, st_spectype: 'G2 V', st_teff: 5800, st_rad: 1.0, st_mass: 1.0, sy_dist: 120.5, ra: 120.1, dec: 18.2, pl_pubdate: '2016-07', rowupdate, ...extra });
const host = (hostname, st_refname, rowupdate) => ({ hostname, st_refname, sy_name: hostname, hd_name: null, hip_name: null, st_spectype: 'G2 V', st_teff: 5800, st_rad: 1.0, st_mass: 1.0, st_met: 0.02, st_age: 4.5, sy_dist: 120.5, ra: 120.1, dec: 18.2, rowupdate });

const createNasaExoplanetArchiveApi = () => {
  const tables = {
    pscomppars: [planet('K2-100 b', 'K2-100', '2024-05-01'), planet('TOI-700 d', 'TOI-700', '2025-03-10', { discoverymethod: 'Transit', disc_facility: 'TESS' }), planet('Old b', 'Old', '2014-01-01')],
    stellarhosts: [host('K2-100', '<a refstr=MANN_ET_AL__2017>Mann et al. 2017</a>', '2024-05-01'), host('TOI-700', '<a refstr=GILBERT_ET_AL__2020>Gilbert et al. 2020</a>', '2025-03-10')],
    ps: [],
  };
  const handler = (req) => {
    if (req.path !== '/TAP/sync' || req.query.get('format') !== 'json') return { status: 400, text: 'ERROR: bad request' };
    const q = req.query.get('query') || '';
    const m = q.match(/^select (.+) from (\w+)(?: where rowupdate >= '(\d{4}-\d{2}-\d{2})')?$/);
    if (!m || !tables[m[2]]) return { status: 400, text: `ERROR: cannot parse ${q}` };
    const rows = tables[m[2]].filter((r) => !m[3] || r.rowupdate >= m[3]);
    if (m[1] === 'count(*) as n') return { json: [{ n: rows.length }] };
    const want = m[1].split(',');
    return { json: rows.map((r) => Object.fromEntries(want.map((c) => [c, r[c] ?? null]))) };
  };
  return { handler, advance: () => { tables.pscomppars[1] = { ...tables.pscomppars[1], pl_rade: 1.19, rowupdate: '2026-12-20' }; tables.pscomppars.push(planet('TOI-9999 b', 'TOI-9999', '2026-12-22')); } };
};

module.exports = { createNasaExoplanetArchiveApi, ORIGIN };
