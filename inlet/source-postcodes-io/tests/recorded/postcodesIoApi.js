'use strict';
// Recorded Postcodes.io API for the tests, written by hand in the shape of the
// documented API (postcodes.io/docs: GET /postcodes/:postcode, POST /postcodes,
// GET /outcodes/:outcode and GET /postcodes/:postcode/nearest); NOT captured
// from the real service. Some values in it are made up.

const ORIGIN = 'https://api.postcodes.io';
const pc = (postcode, lon, lat, district, ward) => ({ postcode, quality: 1, eastings: 530047, northings: 179951, country: 'England', nhs_ha: 'London', longitude: lon, latitude: lat, european_electoral_region: 'London', primary_care_trust: 'Westminster', region: 'London', lsoa: 'Westminster 018C', msoa: 'Westminster 018', incode: postcode.split(' ')[1], outcode: postcode.split(' ')[0], parliamentary_constituency: 'Cities of London and Westminster', admin_district: district, parish: 'Westminster, unparished area', admin_county: null, admin_ward: ward, ced: null, ccg: 'NHS North West London', nuts: 'Westminster', pfa: 'Metropolitan Police', codes: { admin_district: 'E09000033', admin_ward: 'E05013806' } });
const db = { SW1A2AA: pc('SW1A 2AA', -0.127695, 51.50354, 'Westminster', "St James's"), EC1A1BB: pc('EC1A 1BB', -0.096854, 51.520165, 'City of London', 'Aldersgate') };

const createPostcodesIoApi = () => {
  let near = [{ ...db.SW1A2AA, distance: 0 }, { ...pc('SW1A 2AB', -0.1276, 51.5036, 'Westminster', "St James's"), distance: 12.3 }];
  const handler = (req) => {
    const m = req.path.match(/^\/postcodes\/([A-Z0-9]+)(\/nearest)?$/);
    if (m) {
      if (!db[m[1]]) return { status: 404, json: { status: 404, error: 'Postcode not found' } };
      return { json: { status: 200, result: m[2] ? near : db[m[1]] } };
    }
    if (req.method === 'POST' && req.path === '/postcodes') {
      const list = (req.body || {}).postcodes;
      if (!Array.isArray(list) || list.length > 100) return { status: 400, json: { status: 400, error: 'Invalid JSON query submitted.' } };
      return { json: { status: 200, result: list.map((query) => ({ query, result: db[query.replace(/ /g, '').toUpperCase()] || null })) } };
    }
    if (req.path === '/outcodes/SW1A') return { json: { status: 200, result: { outcode: 'SW1A', longitude: -0.1384, latitude: 51.5027, northings: 179818, eastings: 529336, admin_district: ['Westminster'], parish: ['Westminster, unparished area'], admin_county: [], admin_ward: ["St James's", 'Vincent Square'], country: ['England'] } } };
    return { status: 404, json: { status: 404, error: 'Resource not found' } };
  };
  return { handler, advance: () => { near = [...near, { ...pc('SW1A 2AD', -0.1274, 51.5031, 'Westminster', "St James's"), distance: 40.1 }]; } };
};

module.exports = { createPostcodesIoApi, ORIGIN };
