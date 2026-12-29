'use strict';
// Recorded Met collection API for the tests, written by hand in the shape of
// the documented API (metmuseum.github.io: /public/collection/v1/departments,
// /objects?departmentIds=, /search and /objects/:id); NOT captured from the
// real service. Some values in it are made up.

const ORIGIN = 'https://collectionapi.metmuseum.org';
const P = '/public/collection/v1';
const obj = (objectID, title, artist, date, extra = {}) => ({ objectID, isHighlight: false, accessionNumber: `29.100.${objectID}`, accessionYear: '1929', isPublicDomain: true, primaryImage: `https://images.metmuseum.org/CRDImages/ep/original/${objectID}.jpg`, primaryImageSmall: `https://images.metmuseum.org/CRDImages/ep/web-large/${objectID}.jpg`, additionalImages: [], constituents: [], department: 'European Paintings', objectName: 'Painting', title, culture: '', period: '', dynasty: '', artistDisplayName: artist, artistDisplayBio: 'Dutch, 1853–1890', artistNationality: 'Dutch', artistBeginDate: '1853', artistEndDate: '1890', objectDate: date, objectBeginDate: Number(date), objectEndDate: Number(date), medium: 'Oil on canvas', dimensions: '73 x 92 cm', creditLine: 'Bequest, 1929', geographyType: '', city: '', country: '', classification: 'Paintings', metadataDate: '2026-11-03T04:51:53.093Z', repository: 'Metropolitan Museum of Art, New York, NY', objectURL: `https://www.metmuseum.org/art/collection/search/${objectID}`, tags: [{ term: 'Landscapes', AAT_URL: 'http://vocab.getty.edu/page/aat/300132294', Wikidata_URL: 'https://www.wikidata.org/wiki/Q191163' }], objectWikidata_URL: '', GalleryNumber: '822', ...extra });

const createMetMuseumApi = () => {
  const db = { 436524: obj(436524, 'Sunflowers', 'Vincent van Gogh', '1887'), 437980: obj(437980, 'Cypresses', 'Vincent van Gogh', '1889', { isHighlight: true }) };
  let ids = [436524, 437980, 999999];
  const handler = (req) => {
    if (req.path === `${P}/departments`) return { json: { departments: [{ departmentId: 11, displayName: 'European Paintings' }, { departmentId: 21, displayName: 'Modern Art' }] } };
    if (req.path === `${P}/objects`) {
      if (req.query.get('departmentIds') !== '11') return { json: { total: 0, objectIDs: null } };
      return { json: { total: ids.length, objectIDs: ids } };
    }
    if (req.path === `${P}/search`) {
      if (!req.query.get('q')) return { status: 400, json: { message: 'q is required' } };
      return { json: { total: 1, objectIDs: [436524] } };
    }
    const m = req.path.match(/^\/public\/collection\/v1\/objects\/(\d+)$/);
    if (m && db[m[1]]) return { json: db[m[1]] };
    return { status: 404, json: { message: 'ObjectID not found' } };
  };
  return { handler, advance: () => { db[438722] = obj(438722, 'Wheat Field with Cypresses', 'Vincent van Gogh', '1889'); db[437980] = { ...db[437980], GalleryNumber: '825' }; ids = [...ids, 438722]; } };
};

module.exports = { createMetMuseumApi, ORIGIN };
