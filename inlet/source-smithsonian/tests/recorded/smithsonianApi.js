'use strict';
// Recorded Smithsonian Open Access API v1.0 for the tests, written by hand in
// the shape of its documentation (edan.si.edu/openaccess/apidocs); NOT
// captured from the real API. Every value in it is made up.
//
// The api.data.gov key goes in the api_key query parameter. /search and
// /category/{cat}/search take q, start, rows (at most 1000), sort, type and
// row_group and answer { status, responseCode, response: { rows, rowCount } }
// with EDAN records (times in seconds); /stats answers { response: { units } };
// /terms/{category} answers { response: { terms: [text] } }. A bad key
// answers 403 { error: { code, message } }.

const ORIGIN = 'https://api.si.edu';
const KEY = 'si0123456789abcdef0123456789abcdef0123456';

const createSmithsonianApi = () => {
  let more = false;
  let calls = 0;
  const obj = (i, title, unit, upd) => ({ id: `edanmdm-nmah_${i}`, version: '', unitCode: unit, linkedId: '0', type: 'edanmdm', content: { descriptiveNonRepeating: { record_ID: `nmah_${i}`, online_media: { mediaCount: 1, media: [{ type: 'Images', content: `https://ids.si.edu/ids/deliveryService?id=${i}`, usage: { access: 'CC0' } }] }, unit_code: unit, title_sort: title.toUpperCase(), title: { label: 'Title', content: title }, metadata_usage: { access: 'CC0' }, data_source: 'National Museum of American History', record_link: `http://n2t.net/ark:/65665/${i}`, guid: `http://n2t.net/ark:/65665/${i}` }, indexedStructured: { date: ['1930s'], object_type: ['quilts'], topic: ['Textiles'], place: ['United States'], name: ['A Maker'] }, freetext: { notes: [{ label: 'Description', content: 'A quilt.' }] } }, hash: 'abc', docSignature: 'def', timestamp: 1500000000 + i, lastTimeUpdated: upd, title, url: `edanmdm:nmah_${i}` });
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit.' } } };
    const s = req.path.match(/^\/openaccess\/api\/v1\.0(?:\/category\/(art_design|history_culture|science_technology))?\/search$/);
    if (s) {
      const rows = Number(q.get('rows')); const start = Number(q.get('start') || 0);
      if (!q.get('q') || !(rows >= 1 && rows <= 1000)) return { status: 400, json: { status: 400, responseCode: 0, message: 'q and rows (1 to 1000) are required' } };
      const all = [obj(1, 'Crazy quilt', 'NMAH', 1766000000), obj(2, 'Star quilt', 'NMAH', 1766100000), ...(more ? [obj(3, 'Log cabin quilt', 'NMAH', 1766900000)] : [])].filter(() => !s[1] || s[1] === 'history_culture');
      return { json: { status: 200, responseCode: 1, response: { rows: all.slice(start, start + rows), rowCount: all.length, message: 'content found' } } };
    }
    if (req.path === '/openaccess/api/v1.0/stats') return { json: { status: 200, responseCode: 1, response: { total_objects: 15000000, units: [{ unit: 'NMAH', total_objects: 1800000, metadata_usage: { CC0: 900000 }, online_media: { CC0: 400000 } }, { unit: 'NASM', total_objects: 80000, metadata_usage: { CC0: 70000 }, online_media: { CC0: 30000 } }] } } };
    const t = req.path.match(/^\/openaccess\/api\/v1\.0\/terms\/([a-z_]+)$/);
    if (t) return { json: { status: 200, responseCode: 1, response: { terms: { unit_code: ['NASM', 'NMAH', 'NMNH'], object_type: ['quilts', 'photographs'] }[t[1]] || [] } } };
    return { status: 404, json: { status: 404, responseCode: 0, message: 'Not found' } };
  };
  return { handler, advance: () => { more = true; } };
};

module.exports = { createSmithsonianApi, ORIGIN, KEY };
