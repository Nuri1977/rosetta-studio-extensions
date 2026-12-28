'use strict';
// Recorded Steam Web API for the tests, written by hand in the shape of the
// documented API (partner.steamgames.com/doc/webapi: IStoreService/GetAppList
// with if_modified_since, last_appid and have_more_results, ISteamNews/
// GetNewsForApp, ISteamUserStats/GetNumberOfCurrentPlayers and
// GetGlobalAchievementPercentagesForApp); NOT captured from the real service.
// The apps and numbers in it are made up.

const ORIGIN = 'https://api.steampowered.com';
const KEY = 'demo-steam-key';
const D = (s) => Math.floor(Date.parse(s) / 1000);

const createSteamApi = () => {
  const apps = [{ appid: 10, name: 'Sample Shooter', last_modified: D('2026-10-01T00:00:00Z'), price_change_number: 101 }, { appid: 440, name: 'Example Fortress', last_modified: D('2026-12-01T00:00:00Z'), price_change_number: 202 }, { appid: 570, name: 'Test Arena', last_modified: D('2026-12-10T00:00:00Z'), price_change_number: 303 }];
  const news = { 440: [{ gid: '5001', title: 'Winter update', url: 'https://store.steampowered.com/news/1', is_external_url: false, author: 'Dev', contents: 'Patch notes.', feedlabel: 'Community Announcements', date: D('2026-12-20T18:00:00Z'), feedname: 'steam_community_announcements', feed_type: 1, appid: 440, tags: ['patchnotes'] }], 570: [] };
  const players = { 440: 51234, 570: 612000 };
  const handler = (req) => {
    if (req.path === '/ISteamWebAPIUtil/GetServerInfo/v1/') return { json: { servertime: D('2026-12-27T12:00:00Z'), servertimestring: 'Sun Dec 27 04:00:00 2026' } };
    if (req.path === '/IStoreService/GetAppList/v1/') {
      if (req.query.get('key') !== KEY) return { status: 403, text: '<html><body><h1>Forbidden</h1>Access is denied. Retrying will not help. Please verify your <pre>key=</pre> parameter.</body></html>' };
      const after = Number(req.query.get('last_appid') || 0); const since = Number(req.query.get('if_modified_since') || 0);
      const hit = apps.filter((a) => a.appid > after && a.last_modified > since); const page = hit.slice(0, 2); // small pages, so the test pages
      return { json: { response: page.length ? { apps: page, have_more_results: hit.length > 2, last_appid: page[page.length - 1].appid } : {} } };
    }
    const app = req.query.get('appid') || req.query.get('gameid');
    if (req.path === '/ISteamNews/GetNewsForApp/v2/') return news[app] ? { json: { appnews: { appid: Number(app), newsitems: news[app], count: news[app].length } } } : { status: 403, json: { appnews: {} } };
    if (req.path === '/ISteamUserStats/GetNumberOfCurrentPlayers/v1/') return { json: { response: players[app] ? { player_count: players[app], result: 1 } : { result: 42 } } };
    if (req.path === '/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/') return { json: { achievementpercentages: { achievements: app === '440' ? [{ name: 'TF_PLAY_GAME', percent: '78.4' }, { name: 'TF_WIN_MATCH', percent: 52.1 }] : [] } } };
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { apps[1].last_modified = D('2026-12-26T00:00:00Z'); news[440].unshift({ ...news[440][0], gid: '5002', title: 'Hotfix', date: D('2026-12-26T09:00:00Z') }); } };
};

module.exports = { createSteamApi, ORIGIN, KEY };
