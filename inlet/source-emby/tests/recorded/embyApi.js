'use strict';
// Recorded Emby Server API for the tests, written by hand in the shape of
// Emby's REST API documentation (dev.emby.media); NOT captured from a real
// server. Every title and ID in it is made up.
//
// X-Emby-Token header. Items and the activity log page with StartIndex and
// Limit and give Items and TotalRecordCount; the activity log comes newest
// first. Users, libraries and sessions come as plain arrays.

const ORIGIN = 'https://emby.example.com';
const KEY = 'emby_recorded';

const createEmbyApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00.0000000Z`;
  const users = [{ Id: 'u1', Name: 'sam', ServerId: 's1', HasPassword: true, HasConfiguredPassword: true, Policy: { IsAdministrator: true, IsDisabled: false, IsHidden: false }, DateCreated: t(0), LastLoginDate: t(1), LastActivityDate: t(2) }];
  const libs = [{ Name: 'Movies', Locations: ['/media/movies'], CollectionType: 'movies', ItemId: 'lib1', LibraryOptions: {} }];
  const item = (k) => ({ Id: `i${k}`, Name: `Movie ${k}`, ServerId: 's1', Type: 'Movie', MediaType: 'Video', IsFolder: false, ParentId: 'lib1', ProductionYear: 2000 + k, PremiereDate: '2020-05-01T00:00:00.0000000Z', OfficialRating: 'PG', CommunityRating: 7.2, RunTimeTicks: 72000000000, Genres: ['Drama'], Studios: [{ Name: 'Studio', Id: 9 }], ProviderIds: { Tmdb: String(1000 + k) }, Path: `/media/movies/Movie ${k}.mkv`, DateCreated: t(k) });
  const items = Array.from({ length: 101 }, (_, k) => item(k + 1));
  const act = (k) => ({ Id: k, Name: `sam is playing Movie ${k}`, Type: 'playback.start', ShortOverview: null, Overview: null, ItemId: `i${k}`, UserId: 'u1', Severity: 'Info', Date: t(k) });
  const activity = Array.from({ length: 101 }, (_, k) => act(k + 1));
  const sessions = [{ Id: 'se1', UserId: 'u1', UserName: 'sam', Client: 'Emby Web', DeviceName: 'Firefox', DeviceId: 'd1', ApplicationVersion: '4.8.10.0', RemoteEndPoint: '10.0.0.5', NowPlayingItem: { Id: 'i3', Name: 'Movie 3' }, PlayState: { IsPaused: false, PlayMethod: 'DirectPlay' }, LastActivityDate: t(5) }];
  const devices = [{ Id: 'd1', Name: 'Firefox', AppName: 'Emby Web', AppVersion: '4.8.10.0', LastUserName: 'sam', LastUserId: 'u1', DateLastActivity: t(5) }];
  const page = (rows, req) => {
    const s = Number(req.query.get('StartIndex') || 0); const l = Number(req.query.get('Limit') || rows.length);
    return { json: { Items: rows.slice(s, s + l), TotalRecordCount: rows.length } };
  };
  const handler = (req) => {
    if (req.headers['x-emby-token'] !== KEY) return { status: 401, text: 'Access token is invalid or expired.' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/System/Info') return { json: { ServerName: 'Home', Version: '4.8.10.0', Id: 's1', OperatingSystem: 'Linux' } };
    if (req.path === '/Users') return { json: users };
    if (req.path === '/Library/VirtualFolders') return { json: libs };
    if (req.path === '/Items') return page(items, req);
    if (req.path === '/System/ActivityLog/Entries') return page([...activity].reverse(), req);
    if (req.path === '/Sessions') return { json: sessions };
    if (req.path === '/Devices') return { json: { Items: devices, TotalRecordCount: devices.length } };
    return { status: 404, text: 'Not found' };
  };
  const advance = () => { items.push(item(102)); activity.push(act(102)); };
  return { handler, key: KEY, advance };
};

module.exports = { createEmbyApi, ORIGIN };
