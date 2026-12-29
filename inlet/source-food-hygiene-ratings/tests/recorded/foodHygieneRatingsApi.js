'use strict';
// Recorded Food Standards Agency food hygiene rating API for the tests,
// written by hand in the shape of the documented API (api.ratings.food.gov.uk/help,
// version 2 by the x-api-version header: /Authorities, /Authorities/basic,
// /Regions, /BusinessTypes, /Ratings, /Establishments?localAuthorityId=
// &pageNumber=&pageSize=); NOT captured from the real service. The
// establishments are made up.

const ORIGIN = 'https://api.ratings.food.gov.uk';
const meta = (n) => ({ dataSource: 'Lucene', extractDate: '0001-01-01T00:00:00', itemCount: n, returncode: 'OK', totalCount: n, totalPages: 1, pageSize: n, pageNumber: 1 });

const createFoodHygieneRatingsApi = () => {
  const est = { 197: Array.from({ length: 1003 }, (_, i) => ({ FHRSID: 500000 + i, LocalAuthorityBusinessID: `B${i}`, BusinessName: `Cafe ${i}`, BusinessType: 'Restaurant/Cafe/Canteen', BusinessTypeID: 1, AddressLine1: `${i} High Street`, AddressLine2: '', AddressLine3: 'Bath', AddressLine4: '', PostCode: 'BA1 1AA', Phone: '', RatingValue: i % 50 === 0 ? 'AwaitingInspection' : '5', RatingKey: 'fhrs_5_en-gb', RatingDate: i % 50 === 0 ? null : '2026-11-02T00:00:00', LocalAuthorityCode: '855', LocalAuthorityName: 'Bath and North East Somerset', LocalAuthorityWebSite: 'http://www.bathnes.gov.uk', LocalAuthorityEmailAddress: 'food@example.org', scores: { Hygiene: 0, Structural: 5, ConfidenceInManagement: 5 }, SchemeType: 'FHRS', geocode: { longitude: '-2.359', latitude: '51.381' }, RightToReply: '', Distance: null, NewRatingPending: false, meta: { dataSource: null, extractDate: '0001-01-01T00:00:00', itemCount: 0, returncode: null, totalCount: 0, totalPages: 0, pageSize: 0, pageNumber: 0 }, links: [] })) };
  const handler = (req) => {
    if (req.headers['x-api-version'] !== '2') return { status: 400, json: { Message: 'The x-api-version header is needed' } };
    const auth = { LocalAuthorityId: 197, LocalAuthorityIdCode: '855', Name: 'Bath and North East Somerset', FriendlyName: 'bath-and-north-east-somerset', Url: 'http://www.bathnes.gov.uk', SchemeUrl: '', Email: 'food@example.org', RegionName: 'South West', FileName: 'http://ratings.food.gov.uk/OpenDataFiles/FHRS855en-GB.xml', FileNameWelsh: null, EstablishmentCount: 1003, CreationDate: '2010-08-17T00:00:00', LastPublishedDate: '2026-12-20T00:33:43.6', SchemeType: 1, links: [] };
    if (req.path === '/Authorities/basic') return { json: { authorities: [{ LocalAuthorityId: 197, LocalAuthorityIdCode: '855', Name: auth.Name, EstablishmentCount: 1003, SchemeType: 1, links: [] }], meta: meta(1), links: [] } };
    if (req.path === '/Authorities') return { json: { authorities: [auth], meta: meta(1), links: [] } };
    if (req.path === '/Regions') return { json: { regions: [{ id: 1, name: 'East Counties', nameKey: 'East Counties', code: 'EC', links: [] }, { id: 7, name: 'South West', nameKey: 'South West', code: 'SW', links: [] }], meta: meta(2), links: [] } };
    if (req.path === '/BusinessTypes') return { json: { businessTypes: [{ BusinessTypeId: 1, BusinessTypeName: 'Restaurant/Cafe/Canteen', links: [] }], meta: meta(1), links: [] } };
    if (req.path === '/Ratings') return { json: { ratings: [{ ratingId: 12, ratingName: '5', ratingKey: 'fhrs_5_en-gb', ratingKeyName: '5', schemeTypeId: 1, links: [] }], meta: meta(1), links: [] } };
    if (req.path === '/Establishments') {
      const all = est[req.query.get('localAuthorityId')] || []; const size = Number(req.query.get('pageSize') || 5000); const p = Number(req.query.get('pageNumber') || 1);
      return { json: { establishments: all.slice((p - 1) * size, p * size), meta: { ...meta(all.length), pageNumber: p, pageSize: size, totalPages: Math.ceil(all.length / size) }, links: [] } };
    }
    return { status: 404, json: { Message: 'Not found' } };
  };
  return { handler, advance: () => { est[197][1].RatingValue = '4'; est[197][1].scores.Hygiene = 5; } };
};

module.exports = { createFoodHygieneRatingsApi, ORIGIN };
