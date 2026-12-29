'use strict';
// Recorded Cleveland Museum of Art answers for the tests, written by hand in
// the shape of the Open Access API documentation (openaccess-api.clevelandart.org);
// NOT captured from the real service. Every artwork and artist in it is made up.
//
// /api/artworks/, /api/creators/ and /api/exhibitions/ are
// { info: { total, parameters }, data: [...] }, paged with skip and limit
// (at most 1000). A bad parameter is a 400 { detail }.

const ORIGIN = 'https://openaccess-api.clevelandart.org';

const createClevelandArtApi = () => {
  let works = 3200;
  const artwork = (k) => ({ id: 90000 + k, accession_number: `1999.${k}`, share_license_status: k % 3 ? 'CC0' : 'Copyrighted', tombstone: `Sample Work ${k}, 1890. Oil on canvas.`, current_location: k % 4 ? null : 'Gallery 222', title: `Sample Work ${k}`, title_in_original_language: null, series: null, creation_date: '1890', creation_date_earliest: 1890, creation_date_latest: 1890 + (k % 3), type: k % 2 ? 'Painting' : 'Print', collection: 'P - Impressionist', technique: 'oil on canvas', department: k % 2 ? 'Modern European Painting and Sculpture' : 'Prints', culture: ['France, 19th century'], measurements: 'Framed: 80 x 60 cm', creditline: 'Gift of a sample donor', copyright: null, description: k === 7 ? 'A sample harbour at dusk.' : null, url: `https://clevelandart.org/art/1999.${k}`, images: k % 5 ? { web: { url: `https://openaccess-cdn.clevelandart.org/1999.${k}/1999.${k}_web.jpg`, width: '893', height: '1200' } } : null, creators: [{ id: 5000 + (k % 40), description: `Sample Painter ${k % 40} (French, 1850-1920)`, role: 'artist', biography: null }], updated_at: '2026-11-02 08:15:27.000000' });
  const creator = (k) => ({ id: 5000 + k, name: `Sample Painter ${k}`, nationality: 'French', description: `Sample Painter ${k} (French, 1850-1920)`, birth_year: '1850', death_year: k % 2 ? '1920' : null, biography: null, artworks: [] });
  const exhibition = (k) => ({ id: 300 + k, title: `Sample Exhibition ${k}`, description: '<p>Sample text.</p>', opening_date: `2025-0${(k % 9) + 1}-01`, closing_date: `2025-0${(k % 9) + 1}-28`, organizer: 'The Cleveland Museum of Art', is_venue_only: k === 2, url: `https://clevelandart.org/exhibitions/sample-${k}`, venues: [{ name: 'The Cleveland Museum of Art', opening_date: '2025-01-01', closing_date: '2025-02-01' }] });
  const page = (q, total, make, filter = () => true) => {
    const skip = Number(q.get('skip') || 0); const limit = Number(q.get('limit') || 1000);
    if (limit > 1000) return { status: 400, json: { detail: 'limit is at most 1000' } };
    const all = []; for (let k = 1; k <= total; k += 1) { const r = make(k); if (filter(r)) all.push(r); }
    return { json: { info: { total: all.length, parameters: Object.fromEntries(q) }, data: all.slice(skip, skip + limit) } };
  };
  const handler = (req) => {
    const q = req.query;
    if (req.path === '/api/artworks/') {
      return page(q, works, artwork, (r) => (!q.get('type') || r.type === q.get('type')) && (!q.get('department') || r.department === q.get('department')) && (!q.get('cc0') || r.share_license_status === 'CC0') && (!q.get('has_image') || r.images) && (!q.get('q') || JSON.stringify(r).toLowerCase().includes(q.get('q').toLowerCase())));
    }
    if (req.path === '/api/creators/') return page(q, 40, (k) => creator(k - 1));
    if (req.path === '/api/exhibitions/') return page(q, 9, exhibition);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { works += 2; };
  return { handler, advance };
};

module.exports = { createClevelandArtApi, ORIGIN };
