'use strict';
// Recorded Last.fm answers for the tests, written by hand in the shape of the
// Last.fm API documentation (www.last.fm/api); NOT captured from a real
// account. Every name in it is made up.
//
// Every call is GET /2.0/?method=...&format=json with api_key. Lists carry
// '@attr' { page, perPage, totalPages, total } as text; numbers come as text.
// Errors are { error, message }: 10 (invalid key, 403), 6 (no such user, 404),
// 29 (rate limit). One 429 on the way.

const ORIGIN = 'https://ws.audioscrobbler.com';
const KEY = 'RECORDED0000000000000000000000ab';
const T0 = Date.UTC(2026, 0, 1) / 1000;

const createLastfmApi = () => {
  let calls = 0;
  const scrobbles = [];
  for (let k = 1; k <= 530; k += 1) scrobbles.push({ artist: { mbid: '', '#text': `Band ${k % 20}` }, streamable: '0', image: [], mbid: '', album: { mbid: '', '#text': `Album ${k % 35}` }, name: `Song ${k}`, url: `https://www.last.fm/music/Band/_/Song${k}`, date: { uts: String(T0 - k * 900), '#text': 'recorded' } });
  const loved = Array.from({ length: 45 }, (_, k) => ({ name: `Loved ${k}`, mbid: '', url: 'https://www.last.fm/x', date: { uts: String(T0 - k * 86400), '#text': 'x' }, artist: { name: `Band ${k % 20}`, mbid: '', url: 'https://www.last.fm/y' } }));
  const artists = Array.from({ length: 20 }, (_, k) => ({ name: `Band ${k}`, mbid: '', playcount: String(500 - k * 10), url: 'https://www.last.fm/z', '@attr': { rank: String(k + 1) } }));
  const tracks = Array.from({ length: 250 }, (_, k) => ({ name: `Song ${k}`, mbid: '', duration: '215', playcount: String(300 - k), url: 'https://www.last.fm/t', artist: { name: `Band ${k % 20}`, mbid: '', url: 'u' }, '@attr': { rank: String(k + 1) } }));
  const user = { name: 'recorded_listener', realname: 'Rec Listener', url: 'https://www.last.fm/user/recorded_listener', country: 'North Macedonia', playcount: '530', artist_count: '20', track_count: '530', album_count: '35', subscriber: '0', registered: { unixtime: '1262304000', '#text': 1262304000 } };
  const page = (root, item, rows, q) => {
    const per = Number(q.get('limit') || 50); const p = Number(q.get('page') || 1);
    return { json: { [root]: { [item]: rows.slice((p - 1) * per, p * per), '@attr': { user: user.name, page: String(p), perPage: String(per), totalPages: String(Math.max(1, Math.ceil(rows.length / per))), total: String(rows.length) } } } };
  };
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 403, json: { error: 10, message: 'Invalid API key - You must be granted a valid key by last.fm' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 29, message: 'Rate limit exceeded' } };
    if (req.path !== '/2.0/' || q.get('format') !== 'json') return { status: 400, json: { error: 3, message: 'Invalid Method' } };
    if (q.get('user') !== user.name) return { status: 404, json: { error: 6, message: 'User not found' } };
    const m = q.get('method');
    if (m === 'user.getinfo') return { json: { user } };
    if (m === 'user.getrecenttracks') {
      const from = Number(q.get('from') || 0);
      const rows = scrobbles.filter((s) => Number(s.date.uts) >= from).sort((a, b) => b.date.uts - a.date.uts);
      const res = page('recenttracks', 'track', rows, q);
      if (q.get('page') === '1') res.json.recenttracks.track.unshift({ ...rows[0], name: 'Playing now', date: undefined, '@attr': { nowplaying: 'true' } });
      return res;
    }
    if (m === 'user.getlovedtracks') return page('lovedtracks', 'track', loved, q);
    if (m === 'user.gettopartists') return page('topartists', 'artist', q.get('period') === '7day' ? artists : [], q);
    if (m === 'user.gettoptracks') return page('toptracks', 'track', q.get('period') === '7day' ? tracks : [], q);
    return { status: 400, json: { error: 3, message: 'Invalid Method' } };
  };
  const advance = () => { scrobbles.push({ ...scrobbles[0], name: 'Fresh song', date: { uts: String(T0 + 600), '#text': 'x' } }); };
  return { key: KEY, handler, advance };
};

module.exports = { createLastfmApi, ORIGIN };
