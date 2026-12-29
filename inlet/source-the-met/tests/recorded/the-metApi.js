'use strict';
// Recorded Met Collection answers for the tests, written by hand in the shape
// of The Metropolitan Museum of Art Collection API documentation
// (metmuseum.github.io); NOT captured from the real service. Every object in
// it is made up.
//
// /objects and /search answer { total, objectIDs }; /objects/{id} answers
// the object, or a 404 { message: "ObjectID not found" }. One 429 on the way.

const ORIGIN = 'https://collectionapi.metmuseum.org';
const DAY = 86400000;

const createMetApi = (now) => {
  let calls = 0;
  const objects = new Map();
  const make = (id, dept, changed) => ({ objectID: id, isHighlight: id % 5 === 0, accessionNumber: `29.100.${id}`, accessionYear: '1929', isPublicDomain: true, primaryImage: `https://images.metmuseum.org/sample/${id}.jpg`, primaryImageSmall: '', additionalImages: [], constituents: [{ constituentID: 1, role: 'Artist', name: 'Sample Painter' }], department: dept === 11 ? 'European Paintings' : 'Asian Art', objectName: 'Painting', title: `Sample work ${id}`, culture: '', period: '', dynasty: '', artistDisplayName: 'Sample Painter', artistDisplayBio: 'Dutch, 1853–1890', artistNationality: 'Dutch', artistBeginDate: '1853', artistEndDate: '1890', objectDate: '1887', objectBeginDate: 1887, objectEndDate: 1887, medium: 'Oil on canvas', dimensions: '17 x 24 in.', measurements: [{ elementName: 'Overall', elementMeasurements: { Height: 43.2 } }], creditLine: 'Sample bequest, 1929', country: '', city: '', classification: 'Paintings', rightsAndReproduction: '', linkResource: '', metadataDate: new Date(changed).toISOString(), repository: 'Metropolitan Museum of Art, New York, NY', objectURL: `https://www.metmuseum.org/art/collection/search/${id}`, tags: [{ term: 'Flowers' }], objectWikidata_URL: '', GalleryNumber: '822', departmentId: dept });
  for (let i = 1; i <= 25; i += 1) objects.set(400 + i, make(400 + i, i % 2 ? 11 : 6, now - (10 - (i % 10)) * DAY));
  objects.set(50, make(50, 11, now - 90 * DAY));
  const gone = 999;
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/public/collection/v1/departments') return { json: { departments: [{ departmentId: 6, displayName: 'Asian Art' }, { departmentId: 11, displayName: 'European Paintings' }, { departmentId: 21, displayName: 'Modern Art' }] } };
    if (req.path === '/public/collection/v1/objects') {
      const since = Date.parse(`${req.query.get('metadataDate')}T00:00:00Z`);
      const depts = (req.query.get('departmentIds') || '').split('|').filter(Boolean).map(Number);
      const list = [...objects.values()].filter((o) => (!since || Date.parse(o.metadataDate) >= since) && (!depts.length || depts.includes(o.departmentId))).map((o) => o.objectID);
      list.push(gone);
      return { json: { total: list.length, objectIDs: list.reverse() } };
    }
    if (req.path === '/public/collection/v1/search') {
      if (req.query.get('q') !== 'sunflowers') return { json: { total: 0, objectIDs: null } };
      return { json: { total: 4, objectIDs: [405, 403, 401, gone] } };
    }
    const m = req.path.match(/^\/public\/collection\/v1\/objects\/(\d+)$/);
    if (m && objects.has(Number(m[1]))) { const { departmentId, ...o } = objects.get(Number(m[1])); return { json: o }; } // eslint-disable-line no-unused-vars
    return { status: 404, json: { message: 'ObjectID not found' } };
  };
  const advance = () => { objects.get(401).metadataDate = new Date(now).toISOString(); objects.get(402).metadataDate = new Date(now).toISOString(); };
  return { handler, advance };
};

module.exports = { createMetApi, ORIGIN };
