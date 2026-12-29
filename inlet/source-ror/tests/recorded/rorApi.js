'use strict';
// Recorded ROR answers for the tests, written by hand in the shape of the ROR
// REST API v2 documentation (ror.readme.io); NOT captured from the real
// service. Every organization in it is made up.
//
// /v2/organizations is { number_of_results, time_taken, items: [...], meta },
// 20 a page (page=1, 2, ...); filter is a comma-separated list of key:value.
// An unknown filter key is a 400 { errors: [text] }.

const ORIGIN = 'https://api.ror.org';
const KEYS = ['types', 'status', 'locations.geonames_details.country_code'];

const createRorApi = () => {
  const n = { MK: 45, AL: 12 };
  const org = (cc, k) => ({
    id: `https://ror.org/0${cc.toLowerCase()}${String(k).padStart(5, '0')}`,
    names: [{ value: `Sample University ${cc} ${k}`, types: ['ror_display', 'label'], lang: 'en' }, { value: `SU${cc}${k}`, types: ['acronym'], lang: null }],
    types: [k % 3 ? 'education' : 'facility'], status: k === 5 ? 'inactive' : 'active', established: 1940 + k, domains: [`su${k}.example.${cc.toLowerCase()}`],
    locations: [{ geonames_id: 785842 + k, geonames_details: { country_code: cc, country_name: cc === 'MK' ? 'North Macedonia' : 'Albania', name: cc === 'MK' ? 'Skopje' : 'Tirana', lat: 41.99, lng: 21.43 } }],
    links: [{ type: 'website', value: `https://su${k}.example.${cc.toLowerCase()}` }, { type: 'wikipedia', value: 'https://en.wikipedia.org/wiki/Sample' }],
    external_ids: k % 2 ? [{ type: 'grid', all: [`grid.${k}.1`], preferred: `grid.${k}.1` }, { type: 'isni', all: [`0000 0001 ${k}`], preferred: null }] : [{ type: 'wikidata', all: [`Q${k}`], preferred: `Q${k}` }],
    relationships: k % 4 ? [] : [{ type: 'child', label: `Sample Institute ${cc} ${k}`, id: `https://ror.org/0${cc.toLowerCase()}9${String(k).padStart(4, '0')}` }],
    admin: { created: { date: '2018-11-14', schema_version: '1.0' }, last_modified: { date: '2025-06-03', schema_version: '2.1' } },
  });
  const handler = (req) => {
    if (req.path !== '/v2/organizations') return { status: 404, json: { errors: ['Not found'] } };
    const parts = (req.query.get('filter') || '').split(',').filter(Boolean).map((p) => [p.slice(0, p.lastIndexOf(':')), p.slice(p.lastIndexOf(':') + 1)]);
    const bad = parts.find(([k]) => !KEYS.includes(k));
    if (bad) return { status: 400, json: { errors: [`filter key ${bad[0]} is not supported`] } };
    const want = (k) => parts.filter(([key]) => key === k).map(([, v]) => v);
    let all = Object.entries(n).flatMap(([cc, total]) => Array.from({ length: total }, (_, i) => org(cc, i + 1)));
    const cc = want('locations.geonames_details.country_code'); const ty = want('types'); const st = want('status');
    all = all.filter((o) => (!cc.length || cc.includes(o.locations[0].geonames_details.country_code)) && (!ty.length || ty.includes(o.types[0])) && (!st.length || st.includes(o.status)));
    if (req.query.get('query')) all = all.filter((o) => o.names[0].value.toLowerCase().includes(req.query.get('query').toLowerCase()));
    const page = Number(req.query.get('page') || 1);
    return { json: { number_of_results: all.length, time_taken: 3, items: all.slice((page - 1) * 20, page * 20), meta: { types: [], statuses: [], countries: [] } } };
  };
  const advance = () => { n.MK += 1; };
  return { handler, advance };
};

module.exports = { createRorApi, ORIGIN };
