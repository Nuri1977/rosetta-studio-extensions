'use strict';
// Recorded MusicBrainz answers for the tests, written by hand in the shape of
// the MusicBrainz web service v2 documentation (musicbrainz.org/doc/
// MusicBrainz_API, JSON with fmt=json); NOT captured from the real service.
// Every artist and record in it is made up.
//
// A lookup is the entity itself; a browse is { "<entity>-count",
// "<entity>-offset", "<entities>": [...] } with keys spelled with hyphens.
// An unknown ID is a 404 { error }. MusicBrainz says slow down with a 503.

const ORIGIN = 'https://musicbrainz.org';
const A = '5b11f4ce-a62d-471e-81fc-a69a8278c7da';
const B = '0383dadf-2a4e-4d10-a46a-e9e041da8eb3';

const createMusicBrainzApi = () => {
  let calls = 0;
  const id = (p, k) => `${p}${String(k).padStart(7, '0')}-1111-4111-8111-111111111111`;
  const n = { [A]: { rg: 130, rel: 15, rec: 60 }, [B]: { rg: 20, rel: 5, rec: 40 } };
  const artists = {
    [A]: { id: A, name: 'Sample Waves', 'sort-name': 'Waves, Sample', type: 'Group', country: 'GB', gender: null, disambiguation: '', 'life-span': { begin: '1987', end: null, ended: false }, area: { name: 'United Kingdom' }, 'begin-area': { name: 'Aberdeen' }, rating: { value: 4.5, 'votes-count': 120 }, isnis: [], ipis: [], aliases: [{ name: 'S. Waves' }], tags: [{ name: 'rock', count: 9 }], genres: [{ name: 'rock' }] },
    [B]: { id: B, name: 'Test Pattern', 'sort-name': 'Pattern, Test', type: 'Person', country: 'MK', gender: 'Female', disambiguation: 'singer', 'life-span': { begin: '1990-04-02', end: null, ended: false }, area: { name: 'North Macedonia' }, 'begin-area': null, rating: { value: null, 'votes-count': 0 }, isnis: [], ipis: [], aliases: [], tags: [], genres: [] },
  };
  const make = { rg: (a, k) => ({ id: id(a.slice(0, 1) === '5' ? 'a' : 'b', k), title: `Album ${k}`, 'primary-type': k % 3 ? 'Album' : 'Single', 'secondary-types': [], 'first-release-date': `20${String(k % 25).padStart(2, '0')}-05-01`, disambiguation: '', tags: [] }),
    rel: (a, k) => ({ id: id(a.slice(0, 1) === '5' ? 'c' : 'd', k), title: `Release ${k}`, status: 'Official', date: '2001-03-04', country: 'XE', barcode: k % 2 ? '1234567890123' : null, packaging: 'Jewel Case', quality: 'normal', disambiguation: '', 'text-representation': { language: 'eng', script: 'Latn' }, 'label-info': [{ 'catalog-number': `CAT${k}`, label: { name: 'Sample Records' } }] }),
    rec: (a, k) => ({ id: id(a.slice(0, 1) === '5' ? 'e' : 'f', k), title: `Song ${k}`, length: 200000 + k, video: false, 'first-release-date': '2001-03-04', disambiguation: '', isrcs: [`GBAAA0100${k}`] }) };
  const browse = { '/ws/2/release-group': ['rg', 'release-groups', 'release-group'], '/ws/2/release': ['rel', 'releases', 'release'], '/ws/2/recording': ['rec', 'recordings', 'recording'] };
  const handler = (req) => {
    calls += 1;
    if (calls === 4) return { status: 503, headers: { 'retry-after': '1' }, json: { error: 'Your requests are exceeding the allowable rate limit.' } };
    if (req.query.get('fmt') !== 'json' || !/^RosettaStudioInlet\//.test(req.headers['user-agent'] || '')) return { status: 400, json: { error: 'fmt=json and a User-Agent are required' } };
    const m = req.path.match(/^\/ws\/2\/artist\/(.+)$/);
    if (m) return artists[m[1]] ? { json: artists[m[1]] } : { status: 404, json: { error: 'Not Found' } };
    const b = browse[req.path];
    if (b) {
      const a = req.query.get('artist');
      if (!n[a]) return { status: 404, json: { error: 'Not Found' } };
      const total = n[a][b[0]]; const offset = Number(req.query.get('offset') || 0); const limit = Math.min(Number(req.query.get('limit') || 25), 100);
      const list = [];
      for (let k = offset + 1; k <= Math.min(total, offset + limit); k += 1) list.push(make[b[0]](a, k));
      return { json: { [`${b[2]}-count`]: total, [`${b[2]}-offset`]: offset, [b[1]]: list } };
    }
    return { status: 404, json: { error: 'Not Found' } };
  };
  const advance = () => { n[B].rg += 1; artists[B].rating = { value: 3, 'votes-count': 1 }; };
  return { handler, advance };
};

module.exports = { createMusicBrainzApi, ORIGIN, A, B };
