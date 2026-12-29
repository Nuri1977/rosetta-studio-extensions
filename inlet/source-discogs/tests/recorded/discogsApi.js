'use strict';
// Recorded Discogs answers for the tests, written by hand in the shape of the
// Discogs API v2 documentation (discogs.com/developers); NOT captured from the
// real service. Every release in it is made up.
//
// Lists are { pagination: { page, pages, per_page, items, urls: { next, last } },
// <list>: [...] }, at most 100 a page. A wrong token is a 401 { message }.
// Discogs wants a User-Agent on every request.

const ORIGIN = 'https://api.discogs.com';
const USER = 'sample_digger';
const TOKEN = 'dgSampleToken000';

const createDiscogsApi = () => {
  let owned = 240;
  const basic = (k) => ({ id: 1000000 + k, master_id: k % 4 ? 50000 + k : 0, master_url: null, resource_url: `${ORIGIN}/releases/${1000000 + k}`, title: `Sample Album ${k}`, year: 1970 + (k % 50), thumb: '', cover_image: `https://i.discogs.com/sample/${k}.jpg`,
    formats: [{ name: 'Vinyl', qty: '1', descriptions: ['LP', 'Album'] }], labels: [{ name: 'Sample Records', catno: `SR-${k}`, id: 77 }], artists: [{ name: `Sample Band ${k % 30}`, anv: '', join: '', role: '', id: 9000 + (k % 30) }], genres: ['Jazz'], styles: k % 2 ? ['Hard Bop'] : [] });
  const coll = (k) => ({ id: 1000000 + (k > 230 ? k - 230 : k), instance_id: 700000000 + k, date_added: `2024-0${(k % 9) + 1}-10T12:00:00-07:00`, rating: k % 6, folder_id: k % 3 ? 1 : 2, basic_information: basic(k > 230 ? k - 230 : k), notes: k === 4 ? [{ field_id: 1, value: 'Mint (M)' }] : undefined });
  const want = (k) => ({ id: 2000000 + k, rating: 0, notes: k === 1 ? 'first press only' : '', date_added: '2025-01-05T09:00:00-08:00', resource_url: '', basic_information: { ...basic(k + 1000), id: 2000000 + k } });
  const listing = (k) => ({ id: 3000000000 + k, resource_url: '', uri: `https://www.discogs.com/sell/item/${3000000000 + k}`, status: k % 5 ? 'For Sale' : 'Draft', price: { currency: 'EUR', value: 10 + k / 2 }, allow_offers: k % 2 === 0, sleeve_condition: 'Very Good Plus (VG+)', condition: 'Near Mint (NM or M-)', posted: '2025-03-01T10:00:00-08:00', ships_from: 'North Macedonia', comments: '', audio: false,
    release: { id: 1000000 + k, description: `Sample Band ${k % 30} - Sample Album ${k} (LP, Album)`, title: `Sample Album ${k}`, artist: `Sample Band ${k % 30}`, year: 1970 + (k % 50), catalog_number: `SR-${k}`, format: 'LP, Album', resource_url: '', thumbnail: '' } });
  const page = (req, key, total, make) => {
    const per = Math.min(Number(req.query.get('per_page') || 50), 100); const p = Number(req.query.get('page') || 1); const pages = Math.max(1, Math.ceil(total / per));
    const urls = {};
    if (p < pages) { const q = new URLSearchParams(req.query); q.set('page', String(p + 1)); urls.next = `${ORIGIN}${req.path}?${q}`; q.set('page', String(pages)); urls.last = `${ORIGIN}${req.path}?${q}`; }
    const list = []; for (let k = (p - 1) * per + 1; k <= Math.min(total, p * per); k += 1) list.push(make(k));
    return { json: { pagination: { page: p, pages, per_page: per, items: total, urls }, [key]: JSON.parse(JSON.stringify(list)) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Discogs token=${TOKEN}`) return { status: 401, json: { message: 'You must authenticate to access this resource.' } };
    if (!/^RosettaStudioInlet\//.test(req.headers['user-agent'] || '')) return { status: 403, json: { message: 'A User-Agent is required.' } };
    if (req.path === '/oauth/identity') return { json: { id: 4242, username: USER, resource_url: `${ORIGIN}/users/${USER}`, consumer_name: 'Personal token' } };
    const base = `/users/${USER}`;
    if (req.path === `${base}/collection/folders`) return { json: { folders: [{ id: 0, name: 'All', count: owned, resource_url: '' }, { id: 1, name: 'Uncategorized', count: owned - 80, resource_url: '' }, { id: 2, name: 'Jazz shelf', count: 80, resource_url: '' }] } };
    if (req.path === `${base}/collection/folders/0/releases`) return page(req, 'releases', owned, coll);
    if (req.path === `${base}/wants`) return page(req, 'wants', 12, want);
    if (req.path === `${base}/inventory`) return page(req, 'listings', 130, listing);
    return { status: 404, json: { message: 'The requested resource was not found.' } };
  };
  const advance = () => { owned += 1; };
  return { handler, advance };
};

module.exports = { createDiscogsApi, ORIGIN, USER, TOKEN };
