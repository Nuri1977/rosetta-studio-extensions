'use strict';
// Recorded Harvard Art Museums API for the tests, written by hand in the shape
// of its documentation (github.com/harvardartmuseums/api-docs); NOT captured
// from the real API. Every value in it is made up.
//
// apikey goes in the query on api.harvardartmuseums.org. Lists answer
// { info: { totalrecordsperquery, totalrecords, pages, page, next }, records }
// where next is a full link to the next page (carrying apikey) and is missing
// on the last page; q takes Elasticsearch query string syntax
// (lastupdate:>=2026-01-01). Times look like 2026-12-01T04:12:33-0500. Errors
// answer { error, status }: a bad key with HTTP 401, a search engine error with
// HTTP 200.

const ORIGIN = 'https://api.harvardartmuseums.org';
const KEY = '01234567-89ab-cdef-0123-456789abcdef';

const createHarvardArtMuseumsApi = () => {
  let calls = 0;
  const objects = [
    { objectid: 101, title: 'Made-up Landscape', classification: 'Paintings', lastupdate: '2026-11-02T04:10:00-0500' },
    { objectid: 102, title: 'Made-up Portrait', classification: 'Paintings', lastupdate: '2026-11-20T04:10:00-0500' },
    { objectid: 103, title: 'Made-up Sketch', classification: 'Drawings', lastupdate: '2026-12-01T04:10:00-0500' },
    { objectid: 104, title: 'Made-up Vase', classification: 'Vessels', lastupdate: '2026-12-02T04:10:00-0500' },
  ];
  const people = [{ personid: 33430, displayname: 'Jane Doe', alphasort: 'Doe, Jane', culture: 'American', gender: 'female', birthplace: 'Boston', displaydate: '1900 - 1980', datebegin: 1900, dateend: 1980, objectcount: 3, url: 'https://www.harvardartmuseums.org/collections/person/33430', lastupdate: '2026-11-05T04:20:00-0500' }];
  const obj = (o) => ({ ...o, objectnumber: `1990.${o.objectid}`, dated: 'c. 1920', datebegin: 1915, dateend: 1925, century: '20th century', culture: 'American', division: 'Modern and Contemporary Art', department: 'Department of Paintings', medium: 'Oil on canvas', dimensions: '50 x 60 cm', creditline: 'Made-up gift', accessionyear: 1990, accessionmethod: 'Gift', people: [{ name: 'Jane Doe', role: 'Artist', personid: 33430 }], url: `https://www.harvardartmuseums.org/collections/object/${o.objectid}`, primaryimageurl: o.objectid === 104 ? null : `https://nrs.harvard.edu/urn-3:HUAM:${o.objectid}`, imagepermissionlevel: 0, totalpageviews: 42, totaluniquepageviews: 30, verificationlevel: 4 });
  const page = (path, rows, q) => {
    const p = Number(q.get('page') || 1); const per = 2; const pages = Math.max(1, Math.ceil(rows.length / per));
    const info = { totalrecordsperquery: per, totalrecords: rows.length, pages, page: p };
    if (p < pages) info.next = `${ORIGIN}${path}?${new URLSearchParams({ ...Object.fromEntries(q), page: String(p + 1) })}`;
    return { json: { info, records: rows.slice((p - 1) * per, p * per) } };
  };
  const since = (q) => { const m = /^lastupdate:>=(\d{4}-\d\d-\d\d)$/.exec(q.get('q') || ''); return m && m[1]; };
  const handler = (req) => {
    const q = req.query;
    if (q.get('apikey') !== KEY) return { status: 401, json: { error: 'Unauthorized. An apikey is required, and it must be valid.', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'Too many requests', status: 429 } };
    if (req.path === '/object') {
      if (q.get('fields') === 'objectid') return { json: { info: { totalrecords: objects.length, pages: objects.length, page: 1 }, records: [{ objectid: 101 }] } };
      const from = since(q);
      if (!from || q.get('sort') !== 'lastupdate' || q.get('sortorder') !== 'asc') return { json: { error: 'Failed to parse query [lastupdate:>=]', status: 400 } };
      const cls = q.get('classification') ? q.get('classification').split('|') : null;
      return page('/object', objects.filter((o) => new Date(o.lastupdate).toISOString().slice(0, 10) >= from && (!cls || cls.includes(o.classification))).sort((a, b) => Date.parse(a.lastupdate) - Date.parse(b.lastupdate)).map(obj), q);
    }
    if (req.path === '/person') { const from = since(q); return from ? page('/person', people.filter((p) => p.lastupdate.slice(0, 10) >= from), q) : { json: { error: 'bad q', status: 400 } }; }
    if (req.path === '/exhibition') return page('/exhibition', [{ id: 5001, exhibitionid: 5001, title: 'Made-up Show', begindate: '2026-09-01', enddate: '2027-01-10', url: 'https://www.harvardartmuseums.org/visit/exhibitions/5001', primaryimageurl: null, venues: [{ name: 'Harvard Art Museums', city: 'Cambridge' }], description: 'Made up.', lastupdate: '2026-12-01T04:00:00-0500' }], q);
    if (req.path === '/gallery') return page('/gallery', [{ id: 1600, galleryid: 1600, gallerynumber: '1600', name: 'Made-up Gallery', floor: 1, theme: 'Made up', labeltext: null, objectcount: 20, url: 'https://www.harvardartmuseums.org/visit/floor-plan/1/1600', lastupdate: '2026-12-01T04:00:00-0500' }, { id: 2200, galleryid: 2200, gallerynumber: '2200', name: 'Other Gallery', floor: 2, theme: null, labeltext: null, objectcount: 15, url: 'https://www.harvardartmuseums.org/visit/floor-plan/2/2200', lastupdate: '2026-12-01T04:00:00-0500' }], q);
    return { status: 404, json: { error: 'Not found', status: 404 } };
  };
  return { handler, advance: () => { objects.push({ objectid: 105, title: 'Made-up Etching', classification: 'Drawings', lastupdate: '2026-12-20T04:10:00-0500' }); objects[0].lastupdate = '2026-12-21T04:10:00-0500'; } };
};

module.exports = { createHarvardArtMuseumsApi, ORIGIN, KEY };
