'use strict';
// Recorded PhotoPrism REST API for the tests, written by hand in the shape of
// PhotoPrism's API documentation (docs.photoprism.app/developer-guide/api/ and
// its Swagger file); NOT captured from a real library. Every photo, album and
// person in it is made up.
//
// Bearer app password on /api/v1/…. Lists are plain arrays, paged with count
// and offset.

const ORIGIN = 'https://photos.example.com';
const KEY = 'pp_recorded_app_password';

const createPhotoprismApi = () => {
  let calls = 0;
  const t = { CreatedAt: '2026-11-01T10:00:00Z', UpdatedAt: '2026-12-01T10:00:00Z' };
  const photo = (k) => ({ ID: `${k}`, UID: `pqr${String(k).padStart(13, '0')}`, Type: k % 20 ? 'image' : 'video', TypeSrc: '', TakenAt: `2026-08-${String((k % 28) + 1).padStart(2, '0')}T08:30:00Z`, TakenAtLocal: `2026-08-${String((k % 28) + 1).padStart(2, '0')}T10:30:00Z`, TakenSrc: 'meta', TimeZone: 'Europe/Skopje', Path: '2026/08', Name: `IMG_${k}`, OriginalName: `IMG_${k}.jpg`, Title: `Lake ${k}`, Description: '', Year: 2026, Month: 8, Day: (k % 28) + 1, Country: 'mk', PlaceLabel: 'Ohrid, Macedonia', PlaceCity: 'Ohrid', PlaceCountry: 'mk', Lat: 41.1172, Lng: 20.8016, Altitude: 695, Favorite: k === 1, Private: false, CameraMake: 'Acme', CameraModel: 'X100', LensModel: '23mm', Iso: 200, FocalLength: 23, FNumber: 2.8, Exposure: '1/500', Quality: 4, Resolution: 24, Width: 6000, Height: 4000, FileName: `2026/08/IMG_${k}.jpg`, Hash: `h${k}`, EditedAt: null, ...t });
  const album = (uid, type, title, count) => ({ UID: uid, Slug: title.toLowerCase().replace(/\W+/g, '-'), Type: type, Title: title, Location: '', Category: '', Caption: '', Description: '', Path: type === 'folder' ? `2026/${title}` : '', Country: 'zz', Year: 0, Month: 0, Day: 0, Favorite: false, Private: false, PhotoCount: count, ...t });
  const data = {
    photos: Array.from({ length: 1030 }, (_, i) => photo(i + 1)),
    'albums:album': [album('aq1', 'album', 'Summer', 40), album('aq2', 'album', 'Family', 12)],
    'albums:folder': [album('aq3', 'folder', '08', 1030)],
    labels: [{ UID: 'lq1', Slug: 'lake', CustomSlug: 'lake', Name: 'Lake', Priority: 0, Favorite: false, Description: '', PhotoCount: 300, ...t }, { UID: 'lq2', Slug: 'boat', CustomSlug: 'boat', Name: 'Boat', Priority: -1, Favorite: true, Description: '', PhotoCount: 2, ...t }],
    'subjects:person': [{ UID: 'jq1', Type: 'person', Name: 'Ana', Slug: 'ana', Alias: '', Favorite: true, Hidden: false, Private: false, Excluded: false, FileCount: 50, PhotoCount: 48, ...t }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: 'Service Unavailable' } };
    const name = req.path.replace('/api/v1/', '');
    const type = req.query.get('type');
    const rows = data[type ? `${name}:${type}` : name];
    if (!rows) return { status: 404, json: { error: 'Not found' } };
    const count = Number(req.query.get('count'));
    if (!count) return { status: 400, json: { error: 'count is required' } };
    const offset = Number(req.query.get('offset') || 0);
    return { headers: { 'x-count': String(Math.min(count, Math.max(0, rows.length - offset))) }, json: rows.slice(offset, offset + count) };
  };
  const advance = () => { data.photos.push(photo(1031)); data.photos[0].Title = 'Lake at dawn'; };
  return { handler, key: KEY, advance };
};

module.exports = { createPhotoprismApi, ORIGIN };
