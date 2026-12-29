'use strict';
// Recorded iNaturalist answers for the tests, written by hand in the shape of
// the iNaturalist API v1 documentation (api.inaturalist.org/v1/docs); NOT
// captured from the real service. Every observation in it is made up.
//
// Lists are { total_results, page, per_page, results: [...] }; observations
// come oldest id first with order_by=id&order=asc and id_above for the next
// page. A bad parameter is a 422 { error }. One 429 on the way.

const ORIGIN = 'https://api.inaturalist.org';
const HOUR = 3600000;

const createINaturalistApi = (now) => {
  let calls = 0;
  const obs = [];
  const make = (id, updated) => ({ id, uuid: `0000-${id}`, quality_grade: id % 3 ? 'research' : 'needs_id', species_guess: `Bird ${id % 40}`, observed_on: '2026-12-01', time_observed_at: '2026-12-01T09:30:00+01:00', created_at: new Date(updated - HOUR).toISOString(), updated_at: new Date(updated).toISOString(), taxon: { id: 10000 + (id % 40), name: `Avis sample${id % 40}`, rank: 'species', preferred_common_name: `Sample bird ${id % 40}`, iconic_taxon_name: 'Aves' }, user: { id: 7, login: 'sampler' }, place_guess: 'Skopje, MK', location: '41.99,21.43', geojson: { type: 'Point', coordinates: [21.43, 41.99] }, positional_accuracy: 12, obscured: false, captive: false, num_identification_agreements: 2, num_identification_disagreements: 0, identifications_count: 2, comments_count: 0, faves_count: 1, license_code: 'cc-by-nc', uri: `https://www.inaturalist.org/observations/${id}`, photos: id % 2 ? [{ id: 1 }, { id: 2 }] : [], place_ids: [1, 6810] });
  for (let i = 1; i <= 450; i += 1) obs.push(make(1000 + i, now - 5 * 86400000 + i * 60000));
  obs.push(make(9, now - 60 * 86400000));
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too Many Requests', status: 429 } };
    if (req.path === '/v1/observations') {
      if (!req.query.get('place_id') && !req.query.get('taxon_id')) return { status: 422, json: { error: 'filter missing', status: 422 } };
      const since = Date.parse(req.query.get('updated_since') || '1970-01-01');
      const above = Number(req.query.get('id_above') || 0);
      const per = Number(req.query.get('per_page') ?? 30);
      if (req.query.get('order_by') !== 'id' && per) return { status: 422, json: { error: 'order_by', status: 422 } };
      const all = obs.filter((o) => Date.parse(o.updated_at) >= since && o.id > above).sort((a, b) => a.id - b.id);
      return { json: { total_results: all.length, page: 1, per_page: per, results: all.slice(0, per) } };
    }
    if (req.path === '/v1/observations/species_counts') {
      const page = Number(req.query.get('page') || 1);
      const all = Array.from({ length: 40 }, (_, k) => ({ count: 11 + k, taxon: { id: 10000 + k, name: `Avis sample${k}`, rank: 'species', preferred_common_name: `Sample bird ${k}`, iconic_taxon_name: 'Aves', observations_count: 5000 + k } }));
      return { json: { total_results: 40, page, per_page: 500, results: page === 1 ? all : [] } };
    }
    if (req.path === '/v1/places/6810') return { json: { total_results: 1, results: [{ id: 6810, name: 'North Macedonia', display_name: 'North Macedonia', place_type: 12, admin_level: 0, bbox_area: 3.7, location: '41.6,21.7', ancestor_place_ids: [97391, 6810] }] } };
    if (req.path === '/v1/taxa/3,20978') return { json: { total_results: 2, results: [{ id: 3, name: 'Aves', rank: 'class', rank_level: 50, preferred_common_name: 'Birds', iconic_taxon_name: 'Aves', observations_count: 9000000, is_active: true, parent_id: 355675, ancestor_ids: [48460, 1, 2, 355675, 3], wikipedia_url: 'http://en.wikipedia.org/wiki/Bird' }, { id: 20978, name: 'Amphibia', rank: 'class', rank_level: 50, preferred_common_name: 'Amphibians', iconic_taxon_name: 'Amphibia', observations_count: 800000, is_active: true, parent_id: 355675, ancestor_ids: [48460, 1, 2, 355675, 20978], wikipedia_url: null }] } };
    return { status: 404, json: { error: 'Not Found', status: 404 } };
  };
  const advance = () => { obs[0].updated_at = new Date(now - HOUR).toISOString(); obs[1].updated_at = new Date(now - HOUR).toISOString(); obs.push(make(1451, now - 2 * HOUR)); };
  return { handler, advance };
};

module.exports = { createINaturalistApi, ORIGIN };
