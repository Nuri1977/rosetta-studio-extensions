'use strict';
// Recorded Art Institute of Chicago answers for the tests, written by hand in
// the shape of the museum's public API documentation (api.artic.edu/docs);
// NOT captured from the real service. Every artwork, artist and exhibition in
// it is made up.
//
// Lists and searches are { pagination: { total, limit, offset, total_pages,
// current_page }, data, info, config }, paged by page and limit (100 at most)
// and trimmed to the fields asked for. Searches take Elasticsearch-style
// query[...] and sort[...] parameters. A bad parameter is a 400 { status,
// error, detail }. One 429 on the way.

const ORIGIN = 'https://api.artic.edu';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString().slice(0, 19).concat('-05:00');

const createAicApi = (today) => {
  let calls = 0;
  const art = (k, t) => ({ id: 100000 + k, title: `Sample Painting ${k}`, main_reference_number: `2026.${k}`, date_display: 'c. 1890', date_start: 1888, date_end: 1892, artist_display: 'Sample Artist\nFrench, 1850-1910', artist_id: 3000 + (k % 5), artist_title: `Sample Artist ${k % 5}`, place_of_origin: 'France', medium_display: 'Oil on canvas', dimensions: '50 x 60 cm', credit_line: 'Made-up Collection', department_title: 'Painting and Sculpture of Europe', artwork_type_title: 'Painting', classification_titles: ['oil painting'], style_title: 'Impressionism', is_public_domain: k % 4 !== 0, is_on_view: k % 2 === 0, gallery_title: k % 2 ? null : 'Gallery 240', image_id: `img-${k}`, updated_at: iso(t), thumbnail: { alt_text: 'x' } });
  const arts = Array.from({ length: 260 }, (_, k) => art(k + 1, today - (k % 20) * 24 * HOUR - 6 * HOUR));
  const artists = Array.from({ length: 120 }, (_, k) => ({ id: 3000 + k, title: `Sample Artist ${k}`, sort_title: `Artist ${k}, Sample`, birth_date: 1850, death_date: 1910, is_artist: true, description: null, updated_at: iso(today - 9 * HOUR) }));
  const exhibitions = Array.from({ length: 8 }, (_, k) => ({ id: 9000 + k, title: `Made-up Show ${k}`, status: k ? 'Closed' : 'Open', aic_start_at: '2025-10-01T00:00:00-05:00', aic_end_at: '2026-02-01T00:00:00-06:00', gallery_id: 240, gallery_title: 'Gallery 240', is_featured: k === 0, artwork_ids: [100001, 100002], web_url: `https://www.artic.edu/exhibitions/${9000 + k}`, updated_at: iso(today - 9 * HOUR) }));
  const page = (rows, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 12), 100); const p = Number(req.query.get('page') || 1);
    const fields = (req.query.get('fields') || '').split(',').filter(Boolean);
    const data = rows.slice((p - 1) * limit, p * limit).map((r) => (fields.length ? Object.fromEntries(fields.filter((f) => f in r).map((f) => [f, r[f]])) : r));
    return { json: { pagination: { total: rows.length, limit, offset: (p - 1) * limit, total_pages: Math.max(1, Math.ceil(rows.length / limit)), current_page: p }, data, info: { license_text: 'Made-up license text' }, config: { iiif_url: 'https://www.artic.edu/iiif/2' } } };
  };
  const handler = (req) => {
    if (!(req.headers['aic-user-agent'] || '').startsWith('Rosetta Inlet')) return { status: 400, json: { status: 400, error: 'Bad request', detail: 'missing AIC-User-Agent' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, error: 'Too Many Requests', detail: 'Slow down' } };
    if (req.path === '/api/v1/artworks/search') {
      const gte = Date.parse(req.query.get('query[bool][filter][0][range][updated_at][gte]')); const lt = Date.parse(req.query.get('query[bool][filter][0][range][updated_at][lt]'));
      const pd = req.query.get('query[bool][filter][1][term][is_public_domain]');
      if (req.query.get('sort[updated_at][order]') !== 'asc' || Number.isNaN(gte)) return { status: 400, json: { status: 400, error: 'Bad request', detail: 'bad query' } };
      return page(arts.filter((a) => Date.parse(a.updated_at) >= gte && Date.parse(a.updated_at) < lt && (pd !== 'true' || a.is_public_domain)).sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at)), req);
    }
    if (req.path === '/api/v1/artworks') return page(arts, req);
    if (req.path === '/api/v1/artists') return page(artists, req);
    if (req.path === '/api/v1/exhibitions') return page(exhibitions, req);
    return { status: 404, json: { status: 404, error: 'Not found', detail: 'The item you requested cannot be found.' } };
  };
  const advance = () => { arts.push(art(999, today - HOUR)); };
  return { handler, advance };
};

module.exports = { createAicApi, ORIGIN };
