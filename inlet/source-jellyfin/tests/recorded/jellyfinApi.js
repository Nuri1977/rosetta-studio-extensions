'use strict';
// Recorded Jellyfin API for the tests, written by hand in the shape of the
// Jellyfin API reference (api.jellyfin.org); NOT captured from a real server.
// Every name and address in it is made up.
//
// Authorization: MediaBrowser Token="<key>". Field names are PascalCase.
// Items and activity log entries page with StartIndex/startIndex and Limit;
// the activity log takes minDate. Errors are problem details { title,
// status }; one 429.

const ORIGIN = 'https://media.example.com';
const KEY = 'jf_recorded';
const HOUR = 3600 * 1000;

const createJellyfinApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const movie = (k) => ({ Id: `m${k}`, Name: `Movie ${k}`, Type: 'Movie', ParentId: 'lib-movies', ProductionYear: 1990 + (k % 30), PremiereDate: iso(Date.UTC(1990 + (k % 30), 0, 1)), RunTimeTicks: 72000000000 + k, CommunityRating: 7.1, OfficialRating: 'PG-13', Genres: ['Drama'], ProviderIds: { Imdb: `tt${1000 + k}` }, DateCreated: iso(T0 + k * HOUR), Path: '/not-read' });
  const items = [...Array.from({ length: 210 }, (_, k) => movie(k + 1)), { Id: 's1', Name: 'Show', Type: 'Series', ParentId: 'lib-tv', ProductionYear: 2020, Genres: [], ProviderIds: {}, DateCreated: iso(T0) }, { Id: 'e1', Name: 'Pilot', Type: 'Episode', ParentId: 'se1', SeriesName: 'Show', SeasonName: 'Season 1', IndexNumber: 1, ParentIndexNumber: 1, RunTimeTicks: 18000000000, Genres: [], ProviderIds: {}, DateCreated: iso(T0) }];
  const libraries = [{ Name: 'Movies', Locations: ['/media/movies'], CollectionType: 'movies', ItemId: 'lib-movies' }, { Name: 'Shows', Locations: ['/media/tv'], CollectionType: 'tvshows', ItemId: 'lib-tv' }];
  const users = [{ Id: 'u1', Name: 'admin', ServerId: 'srv', HasPassword: true, LastLoginDate: iso(T0), LastActivityDate: iso(T0), Policy: { IsAdministrator: true, IsDisabled: false, AuthenticationProviderId: 'x' } }, { Id: 'u2', Name: 'kid', HasPassword: false, Policy: { IsAdministrator: false, IsDisabled: false } }];
  const devices = { Items: [{ Id: 'd1', Name: 'Living room TV', AppName: 'Jellyfin Android TV', AppVersion: '0.17.0', LastUserId: 'u2', LastUserName: 'kid', DateLastActivity: iso(T0) }], TotalRecordCount: 1, StartIndex: 0 };
  const sessions = [{ Id: 'sess1', UserId: 'u2', UserName: 'kid', Client: 'Jellyfin Android TV', DeviceName: 'Living room TV', DeviceId: 'd1', ApplicationVersion: '0.17.0', LastActivityDate: iso(Date.now()), NowPlayingItem: { Id: 'm3', Name: 'Movie 3', Type: 'Movie' } }];
  const entry = (k, t) => ({ Id: k, Name: `Entry ${k}`, Type: k % 2 ? 'SessionStarted' : 'VideoPlayback', Date: iso(t), UserId: 'u2', ItemId: k % 2 ? null : 'm3', Severity: 'Information', ShortOverview: `IP address: 10.0.0.${k}`, Overview: null });
  const log = Array.from({ length: 205 }, (_, k) => entry(k + 1, T0 + k * HOUR));
  const page = (all, start, limit) => ({ json: { Items: all.slice(start, start + limit), TotalRecordCount: all.length, StartIndex: start } });
  const handler = (req) => {
    if (req.headers.authorization !== `MediaBrowser Token="${KEY}"`) return { status: 401, json: { title: 'Unauthorized', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests', status: 429 } };
    const q = req.query;
    if (req.path === '/System/Info') return { json: { ServerName: 'home-media', Version: '10.10.3', Id: 'srv' } };
    if (req.path === '/Items') {
      if (q.get('Recursive') !== 'true') return { json: { Items: [], TotalRecordCount: 0 } };
      return page(items, Number(q.get('StartIndex') || 0), Number(q.get('Limit') || 100));
    }
    if (req.path === '/Library/VirtualFolders') return { json: libraries };
    if (req.path === '/Users') return { json: users };
    if (req.path === '/Devices') return { json: devices };
    if (req.path === '/Sessions') return { json: sessions };
    if (req.path === '/System/ActivityLog/Entries') {
      const min = q.get('minDate') ? Date.parse(q.get('minDate')) : 0;
      return page(log.filter((e) => Date.parse(e.Date) >= min), Number(q.get('startIndex') || 0), Number(q.get('limit') || 100));
    }
    return { status: 404, json: { title: 'Not Found', status: 404 } };
  };
  const advance = () => {
    log.push(entry(206, Date.now() - HOUR), entry(207, Date.now() - 1000));
    sessions.length = 0;
  };
  return { handler, key: KEY, advance };
};

module.exports = { createJellyfinApi, ORIGIN };
