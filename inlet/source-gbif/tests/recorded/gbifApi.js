'use strict';
// Recorded GBIF answers for the tests, written by hand in the shape of the
// GBIF API documentation (techdocs.gbif.org/en/openapi); NOT captured from the
// real service. Every occurrence, dataset and organization in it is made up.
//
// Searches are { offset, limit, endOfRecords, count, results }; a dataset and
// a taxon are one object each. lastInterpreted takes a day (YYYY-MM-DD).
// A bad parameter is a 400 with a text body. One 429 on the way.

const ORIGIN = 'https://api.gbif.org';
const DAY = 86400000;
const DS = '7a3f0e2c-0000-4000-8000-00000000000a';

const createGbifApi = (today) => {
  let calls = 0;
  const occ = (k, t) => ({ key: 4000000000 + k, datasetKey: DS, publishingOrgKey: 'org-1', basisOfRecord: 'HUMAN_OBSERVATION', occurrenceStatus: 'PRESENT', scientificName: 'Passer domesticus (Linnaeus, 1758)', acceptedScientificName: 'Passer domesticus (Linnaeus, 1758)', taxonKey: 5231190, taxonRank: 'SPECIES', kingdom: 'Animalia', phylum: 'Chordata', class: 'Aves', order: 'Passeriformes', family: 'Passeridae', genus: 'Passer', species: 'Passer domesticus', countryCode: 'MK', stateProvince: 'Skopje', locality: 'Sample park', decimalLatitude: 41.99, decimalLongitude: 21.43, coordinateUncertaintyInMeters: 30, eventDate: '2025-05-04T08:00', year: 2025, month: 5, day: 4, individualCount: k % 3 + 1, recordedBy: 'Sample Observer', institutionCode: 'REC', catalogNumber: `REC-${k}`, license: 'http://creativecommons.org/licenses/by/4.0/legalcode', lastInterpreted: new Date(t).toISOString().replace('Z', '+0000'), issues: k % 2 ? ['COORDINATE_ROUNDED'] : [] });
  const occs = [];
  for (let d = 1; d <= 4; d += 1) for (let k = 0; k < (d === 2 ? 650 : 5); k += 1) occs.push(occ(d * 1000 + k, today - d * DAY + k * 1000));
  const orgs = Array.from({ length: 7 }, (_, k) => ({ key: `org-${k}`, title: `Sample Institute ${k}`, country: 'MK', city: 'Skopje', homepage: ['https://inst.example'], endorsementApproved: true, numPublishedDatasets: k, created: '2020-01-01T00:00:00.000+0000', modified: '2025-01-01T00:00:00.000+0000' }));
  const page = (rows, req, max) => {
    const limit = Math.min(Number(req.query.get('limit') ?? 20), max); const offset = Number(req.query.get('offset') || 0);
    return { json: { offset, limit, endOfRecords: offset + limit >= rows.length, count: rows.length, results: rows.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    if (req.path === '/v1/occurrence/search') {
      const day = req.query.get('lastInterpreted');
      if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return { status: 400, text: 'Invalid date' };
      const rows = occs.filter((o) => (!day || o.lastInterpreted.slice(0, 10) === day) && o.countryCode === req.query.get('country') && req.query.getAll('taxonKey').includes('212'));
      return page(rows, req, 300);
    }
    if (req.path === `/v1/dataset/${DS}`) return { json: { key: DS, title: 'Sample bird counts', type: 'OCCURRENCE', doi: '10.15468/sample', license: 'http://creativecommons.org/licenses/by/4.0/legalcode', publishingOrganizationKey: 'org-1', installationKey: 'inst-1', language: 'eng', created: '2021-03-01T10:00:00.000+0000', modified: '2025-12-01T10:00:00.000+0000', description: 'Made up.' } };
    if (req.path === '/v1/organization') return page(orgs.filter((o) => o.country === req.query.get('country')), req, 1000);
    if (req.path === '/v1/species/212') return { json: { key: 212, scientificName: 'Aves', canonicalName: 'Aves', rank: 'CLASS', taxonomicStatus: 'ACCEPTED', kingdom: 'Animalia', phylum: 'Chordata', class: 'Aves', parentKey: 44, numDescendants: 40000 } };
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => { occs.push(occ(9999, today - DAY + 3600000)); };
  return { dataset: DS, handler, advance };
};

module.exports = { createGbifApi, ORIGIN };
