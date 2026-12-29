'use strict';
// Recorded V&A Collections answers for the tests, written by hand in the
// shape of the V&A Collections API v2 documentation (developers.vam.ac.uk);
// NOT captured from the real service. Every object in it is made up.
//
// A search answers { info: { record_count, pages, page, page_size },
// records: [...], clusters: { facet: { terms: [{ id, value, count }] } } };
// an object answers { meta, record }. A bad parameter is a 422 { detail }.
// One 429 on the way.

const ORIGIN = 'https://api.vam.ac.uk';

const createVamApi = () => {
  let calls = 0;
  let total = 230;
  const rec = (k) => ({ systemNumber: `O${100000 + k}`, accessionNumber: `C.${k}-1920`, objectType: 'Teapot', _currentLocation: { id: 'THES1', displayName: k % 2 ? 'Ceramics, Room 136' : 'In store', type: 'display', site: 'VA', onDisplay: k % 2 === 1, detail: { free: '', case: '3', shelf: '', box: '' } }, _primaryTitle: k % 3 ? '' : `Sample teapot ${k}`, _primaryMaker: { name: 'Sample Pottery', association: 'maker' }, _primaryImageId: `2006AM${k}`, _primaryDate: 'ca. 1760', _primaryPlace: 'Staffordshire', _warningTypes: [], _images: { _primary_thumbnail: `https://framemark.vam.ac.uk/collections/2006AM${k}/full/!100,100/0/default.jpg`, _iiif_image_base_url: `https://framemark.vam.ac.uk/collections/2006AM${k}/` } });
  const clusters = { object_type: { other_terms_record_count: 0, terms: [{ id: 'THES1', value: 'Teapot', count: 200, count_max_error: 0 }, { id: 'THES2', value: 'Teapot and cover', count: 30, count_max_error: 0 }] }, place: { terms: [{ id: 'x28', value: 'Staffordshire', count: 150 }, { id: 'x29', value: 'London', count: 40 }, { id: 'x30', value: 'Jingdezhen', count: 40 }] }, maker: { terms: [{ id: 'A1', value: 'Sample Pottery', count: 120 }, { id: '', value: 'Unknown', count: 110 }] } };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    if (req.path === '/v2/objects/search') {
      const size = Number(req.query.get('page_size') || 15);
      if (size > 100) return { status: 422, json: { detail: [{ msg: 'page_size must be at most 100' }] } };
      if (req.query.get('q') !== 'teapot') return { json: { info: { record_count: 0, pages: 0, page: 1, page_size: size }, records: [], clusters: {} } };
      const page = Number(req.query.get('page') || 1);
      const pages = Math.ceil(total / size);
      const records = [];
      for (let k = (page - 1) * size + 1; k <= Math.min(total, page * size); k += 1) records.push(rec(k));
      return { json: { info: { version: '2.0', record_count: total, record_count_exact: true, parameters: {}, pages, page, page_size: size, image_count: total }, records, clusters } };
    }
    const m = req.path.match(/^\/v2\/museumobject\/(O\d+)$/);
    if (m && Number(m[1].slice(1)) - 100000 <= total) {
      const k = Number(m[1].slice(1)) - 100000;
      return { json: { meta: { version: '2.0', images: {} }, record: { systemNumber: m[1], accessionNumber: `C.${k}-1920`, objectType: 'Teapot', titles: [{ title: `Sample teapot ${k}`, type: '' }], briefDescription: 'Teapot, Staffordshire, about 1760', summaryDescription: 'A made-up teapot.', physicalDescription: 'Globular teapot with a crabstock handle.', artistMakerPerson: [], artistMakerOrganisations: [{ name: { text: 'Sample Pottery', id: 'A1' }, association: { text: 'maker', id: 'AAT1' } }], materialsAndTechniques: 'Earthenware, glazed', materials: [{ text: 'earthenware', id: 'AAT2' }], techniques: [{ text: 'glazing', id: 'AAT3' }], productionDates: [{ date: { text: 'ca. 1760', earliest: '1755-01-01', latest: '1765-12-31' } }], placesOfOrigin: [{ place: { text: 'Staffordshire', id: 'x28' } }], dimensions: [{ dimension: 'Height', value: '12', unit: 'cm' }], creditLine: 'Given by a sample donor', galleryLabels: [], categories: [{ text: 'Ceramics', id: 'THES48' }], styles: [], recordModificationDate: '2024-03-01', recordCreationDate: '2002-01-01' } } };
    }
    return { status: 404, json: { detail: 'Not Found' } };
  };
  return { handler, advance: () => { total += 1; } };
};

module.exports = { createVamApi, ORIGIN };
