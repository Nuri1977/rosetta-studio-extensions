'use strict';
// Recorded GovInfo answers for the tests, written by hand in the shape of the
// GovInfo API documentation (api.govinfo.gov/docs and github.com/usgpo/api);
// NOT captured from the real service. Every package in it is made up.
//
// /collections lists the collections; /collections/{code}/{since} gives the
// packages changed since a time, and /published/{date}?collection=a,b the
// packages issued from a day on; both page with offsetMark and pageSize and
// give the next page as a full nextPage URL without the api_key. A wrong key
// is a 403 { error: { code, message } }.

const ORIGIN = 'https://api.govinfo.gov';
const H = 3600000;
const KEY = 'gi-test-key';

const createGovinfoApi = (startMs) => {
  let last = startMs + 239 * H;
  const iso = (t) => `${new Date(t).toISOString().slice(0, 19)}Z`;
  const pkgs = (code) => {
    const out = [];
    for (let t = startMs - 48 * H; t <= last; t += H) {
      const n = (t - startMs) / H;
      out.push({ packageId: `${code}-${n}`, lastModified: iso(t), packageLink: `${ORIGIN}/packages/${code}-${n}/summary`, docClass: code === 'BILLS' ? 'hr' : 'FR', title: `${code} document ${n}`, congress: code === 'BILLS' ? '119' : '0', dateIssued: iso(t).slice(0, 10) });
    }
    return out;
  };
  const page = (list, req, base) => {
    const size = Number(req.query.get('pageSize') || 10);
    const mark = req.query.get('offsetMark');
    const off = mark === '*' ? 0 : Number(Buffer.from(mark, 'base64').toString());
    const packages = list.slice(off, off + size);
    const next = off + size < list.length ? `${ORIGIN}${base}?offsetMark=${encodeURIComponent(Buffer.from(String(off + size)).toString('base64'))}&pageSize=${size}${req.query.get('collection') ? `&collection=${req.query.get('collection')}` : ''}` : null;
    return { json: { count: list.length, message: null, nextPage: next, previousPage: null, packages } };
  };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://api.data.gov:443' } } };
    if (req.path === '/collections') return { json: { collections: [
      { collectionCode: 'BILLS', collectionName: 'Congressional Bills', packageCount: 260000, granuleCount: null },
      { collectionCode: 'FR', collectionName: 'Federal Register', packageCount: 22000, granuleCount: 900000 },
      { collectionCode: 'CREC', collectionName: 'Congressional Record', packageCount: 7000, granuleCount: 600000 },
    ] } };
    let m = req.path.match(/^\/collections\/([A-Z]+)\/(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$/);
    if (m) return page(pkgs(m[1]).filter((p) => Date.parse(p.lastModified) >= Date.parse(m[2])), req, req.path);
    m = req.path.match(/^\/published\/(\d{4}-\d\d-\d\d)$/);
    if (m) {
      const all = String(req.query.get('collection') || '').split(',').flatMap(pkgs).filter((p) => p.dateIssued >= m[1]);
      return page(all, req, req.path);
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { last += 30 * H; };
  return { handler, advance, KEY };
};

module.exports = { createGovinfoApi, ORIGIN };
