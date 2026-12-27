'use strict';
// Recorded Navidrome (Subsonic / OpenSubsonic API) for the tests, written by
// hand in the shape of the Subsonic API documentation (subsonic.org/pages/api.jsp,
// opensubsonic.netlify.app); NOT captured from a real server. Every artist,
// album and song in it is made up.
//
// u, t = md5(password + s), s, v, c, f=json in the query. Answers are wrapped
// in "subsonic-response"; errors come with HTTP 200 and status "failed".

const crypto = require('node:crypto');

const ORIGIN = 'https://music.example.com';
const USER = 'listener';
const PASSWORD = 'nd-recorded';

const createNavidromeApi = () => {
  let calls = 0;
  const wrap = (body) => ({ json: { 'subsonic-response': { status: 'ok', version: '1.16.1', type: 'navidrome', serverVersion: '0.54.0', openSubsonic: true, ...body } } });
  const fail = (code, message) => ({ json: { 'subsonic-response': { status: 'failed', version: '1.16.1', type: 'navidrome', serverVersion: '0.54.0', openSubsonic: true, error: { code, message } } } });
  const artists = [{ id: 'ar1', name: 'Aurora Lane', albumCount: 1, coverArt: 'ar-ar1', artistImageUrl: '', sortName: 'aurora lane' }, { id: 'ar2', name: 'Blue Harbor', albumCount: 1, coverArt: 'ar-ar2', starred: '2026-12-01T10:00:00Z', sortName: 'blue harbor' }];
  const album = (id, name, artistId, artist) => ({ id, name, artist, artistId, coverArt: `al-${id}`, songCount: 2, duration: 420, playCount: 3, created: '2026-11-01T10:00:00Z', year: 2024, genre: 'Ambient', userRating: 0, isCompilation: false, musicBrainzId: '', sortName: name.toLowerCase() });
  const albums = [album('al1', 'Northern Light', 'ar1', 'Aurora Lane'), album('al2', 'Tides', 'ar2', 'Blue Harbor')];
  const song = (n, al) => ({ id: `so${n}`, parent: al.id, isDir: false, title: `Track ${n}`, album: al.name, albumId: al.id, artist: al.artist, artistId: al.artistId, track: n, discNumber: 1, year: 2024, genre: 'Ambient', coverArt: al.coverArt, size: 5000000 + n, contentType: 'audio/flac', suffix: 'flac', duration: 210, bitRate: 900, path: `${al.artist}/${al.name}/0${n} - Track ${n}.flac`, playCount: n, created: '2026-11-01T10:00:00Z', type: 'music', bpm: 0, musicBrainzId: '' });
  const songs = [song(1, albums[0]), song(2, albums[0]), song(3, albums[1])];
  const playlists = [{ id: 'pl1', name: 'Focus', comment: '', owner: USER, public: false, songCount: 2, duration: 420, created: '2026-12-01T10:00:00Z', changed: '2026-12-10T10:00:00Z', coverArt: 'pl-pl1' }];
  const genres = () => [{ value: 'Ambient', songCount: songs.length, albumCount: albums.length }];
  const handler = (req) => {
    const q = req.query;
    if (q.get('u') !== USER || q.get('t') !== crypto.createHash('md5').update(PASSWORD + q.get('s')).digest('hex') || q.get('f') !== 'json') return fail(40, 'Wrong username or password');
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const offset = Number(q.get('offset') || q.get('songOffset') || 0);
    switch (req.path) {
      case '/rest/ping.view': return wrap({});
      case '/rest/getArtists.view': return wrap({ artists: { ignoredArticles: 'The', index: [{ name: 'A', artist: artists.filter((a) => a.name[0] === 'A') }, { name: 'B', artist: artists.filter((a) => a.name[0] === 'B') }] } });
      case '/rest/getAlbumList2.view': return q.get('type') ? wrap({ albumList2: { album: albums.slice(offset, offset + Number(q.get('size'))) } }) : fail(10, 'Required parameter is missing: type');
      case '/rest/search3.view': return q.get('query') === '""' ? wrap({ searchResult3: { song: songs.slice(offset, offset + Number(q.get('songCount'))) } }) : wrap({ searchResult3: {} });
      case '/rest/getPlaylists.view': return wrap({ playlists: { playlist: playlists } });
      case '/rest/getGenres.view': return wrap({ genres: { genre: genres() } });
      default: return { status: 404, text: '404 page not found' };
    }
  };
  const advance = () => { const al = album('al3', 'Second Wind', 'ar1', 'Aurora Lane'); albums.push(al); songs.push(song(4, al)); };
  return { handler, user: USER, password: PASSWORD, advance };
};

module.exports = { createNavidromeApi, ORIGIN };
