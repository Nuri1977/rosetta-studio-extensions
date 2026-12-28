'use strict';
// Recorded Internet Archive answers for the tests, written by hand in the
// shape of the Internet Archive scrape and metadata API documentation
// (archive.org/developers); NOT captured from the real service. Every item
// in it is made up.
//
// /services/search/v1/scrape is { items: [...], count, cursor, total } with
// cursor gone on the last page; count is 100 to 10000. Fields with several
// values are lists, with one value text. /metadata/{id}/files is
// { result: [{ name, source, format, size, md5, mtime, sha1 }] }, sizes and
// times as text.

const ORIGIN = 'https://archive.org';
const DAY = 86400000;

const createInternetArchiveApi = (today) => {
  let n = 1500;
  const item = (i) => ({ identifier: `sample-item-${i}`, title: i % 10 ? `Sample Item ${i}` : [`Sample Item ${i}`, 'Second title'], mediatype: i % 3 ? 'texts' : 'movies', collection: ['samplecollection', ...(i % 2 ? ['americana'] : [])], creator: i % 4 ? 'Sample Author' : ['Sample Author', 'Other Author'], subject: ['history', 'sample'], date: '1950-01-01T00:00:00Z', year: '1950', language: 'eng', description: 'A made-up item', downloads: 10 * i, item_size: 1000 + i, publicdate: new Date(today - (1500 - i) * DAY / 10).toISOString().replace('.000', ''), addeddate: new Date(today - (1500 - i) * DAY / 10).toISOString().replace('.000', '') });
  const handler = (req) => {
    if (req.path === '/services/search/v1/scrape') {
      const q = req.query.get('q') || '';
      if (!/collection:samplecollection/.test(q)) return { status: 400, json: { error: 'Invalid query', errorType: 'RequestError' } };
      const count = Number(req.query.get('count') || 5000);
      if (count < 100 || count > 10000) return { status: 400, json: { error: 'count must be 100 to 10000' } };
      let list = Array.from({ length: n }, (_, k) => item(k + 1));
      const since = q.match(/addeddate:\[(\d{4}-\d\d-\d\d) TO null\]/);
      if (since) list = list.filter((x) => x.addeddate >= since[1]);
      if (req.query.get('total_only') === 'true') return { json: { total: list.length } };
      const from = Number(req.query.get('cursor') ? Buffer.from(req.query.get('cursor'), 'base64').toString() : 0);
      const fields = (req.query.get('fields') || 'identifier').split(',');
      const items = list.slice(from, from + count).map((x) => Object.fromEntries(fields.filter((f) => f in x).map((f) => [f, x[f]])));
      return { json: { items, count: items.length, ...(from + count < list.length ? { cursor: Buffer.from(String(from + count)).toString('base64') } : {}), total: list.length } };
    }
    const m = req.path.match(/^\/metadata\/sample-item-(\d+)\/files$/);
    if (m) return { json: { result: [{ name: `sample-item-${m[1]}.pdf`, source: 'original', format: 'Text PDF', size: '204800', md5: 'abc', mtime: '1700000000', sha1: 'def' }, { name: `sample-item-${m[1]}_meta.xml`, source: 'original', format: 'Metadata', mtime: '1700000001', size: '900' }] } };
    return { status: 404, json: { error: 'not found' } };
  };
  const advance = () => { n += 20; };
  return { handler, advance };
};

module.exports = { createInternetArchiveApi, ORIGIN, DAY };
