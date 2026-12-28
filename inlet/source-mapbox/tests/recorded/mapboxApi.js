'use strict';
// Recorded Mapbox APIs for the tests, written by hand in the shape of the Mapbox
// API documentation (docs.mapbox.com/api); NOT captured from a real account.
// Every name in it is made up.
//
// The token goes in the access_token query parameter on api.mapbox.com. The
// list endpoints answer a bare list and page with limit and a Link header
// (rel="next", with a start parameter). GET /tokens/v2 answers
// { code: 'TokenValid', token: { user, ... } }. A bad token answers 401 { message }.

const ORIGIN = 'https://api.mapbox.com';

const createMapboxApi = () => {
  let calls = 0;
  let extra = 0;
  const handler = (req) => {
    const q = req.query;
    if (q.get('access_token') !== 'sk.mbx') return { status: 401, json: { message: 'Not Authorized - Invalid Token' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { message: 'Too Many Requests' } };
    if (req.path === '/tokens/v2') return { json: { code: 'TokenValid', token: { usage: 'sk', user: 'acme-maps', authorization: 'cjxxx' } } };
    if (req.path === '/styles/v1/acme-maps') return { json: [{ version: 8, name: 'Shop map', id: 'cjstyle1', owner: 'acme-maps', visibility: 'private', draft: false, created: '2026-03-01T10:00:00.000Z', modified: '2026-12-20T08:00:00.000Z' }] };
    if (req.path === '/tilesets/v1/acme-maps') {
      const page2 = q.get('start') === 'acme-maps.t2';
      const t = (k) => ({ type: 'vector', center: [21.4, 42, 8], created: '2026-04-01T00:00:00.000Z', description: '', filesize: 1000 * k, id: `acme-maps.t${k}`, modified: '2026-12-01T00:00:00.000Z', name: `Tiles ${k}`, visibility: 'private', status: 'available' });
      if (!page2) return { headers: { link: `<${ORIGIN}/tilesets/v1/acme-maps?limit=500&start=acme-maps.t2&access_token=sk.mbx>; rel="next"` }, json: [t(1)] };
      return { json: Array.from({ length: 1 + extra }, (_, i) => t(2 + i)) };
    }
    if (req.path === '/datasets/v1/acme-maps') return { json: [{ owner: 'acme-maps', id: 'ds1', created: '2026-05-01T00:00:00.000Z', modified: '2026-06-01T00:00:00.000Z', bounds: [20, 41, 23, 43], features: 12 + extra, size: 4096, name: 'Stores', description: 'Store points' }] };
    if (req.path === '/uploads/v1/acme-maps') return { json: [{ complete: true, tileset: 'acme-maps.t1', error: null, id: 'up1', name: 'stores.geojson', modified: '2026-04-01T00:05:00.000Z', created: '2026-04-01T00:00:00.000Z', owner: 'acme-maps', progress: 1 }] };
    if (req.path === '/tokens/v2/acme-maps') return { json: [{ client: 'api', note: 'Default public token', usage: 'pk', id: 'tok1', default: true, scopes: ['styles:tiles', 'styles:read'], created: '2026-01-01T00:00:00.000Z', modified: '2026-01-01T00:00:00.000Z', token: 'pk.should-not-be-kept' }, { client: 'api', note: 'Inlet', usage: 'sk', id: 'tok2', default: false, scopes: ['styles:list'], allowedUrls: null, created: '2026-12-01T00:00:00.000Z', modified: '2026-12-01T00:00:00.000Z' }] };
    return { status: 404, json: { message: 'Not Found' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createMapboxApi, ORIGIN };
