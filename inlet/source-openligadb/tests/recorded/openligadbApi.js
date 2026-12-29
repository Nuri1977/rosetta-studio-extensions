'use strict';
// Recorded OpenLigaDB API for the tests, written by hand in the shape of the
// documented public API (api.openligadb.de/index.html: getavailableleagues,
// getavailableteams, getmatchdata and getbltable for a league and season, and
// getlastchangedate); NOT captured from the real service. The teams and
// results are made up.

const ORIGIN = 'https://api.openligadb.de';

const team = (teamId, teamName, shortName) => ({ teamId, teamName, shortName, teamIconUrl: `https://example.org/${teamId}.png`, teamGroupName: null });
const match = (id, day, t1, t2, end) => ({ matchID: id, matchDateTime: `${day}T15:30:00`, timeZoneID: 'W. Europe Standard Time', leagueId: 5001, leagueName: 'Bundesliga 2026/2027', leagueSeason: 2026, leagueShortcut: 'bl1', matchDateTimeUTC: `${day}T14:30:00Z`, group: { groupName: '15. Spieltag', groupOrderID: 15, groupID: 47001 }, team1: t1, team2: t2, lastUpdateDateTime: `${day}T17:25:13.537`, matchIsFinished: !!end, matchResults: end ? [{ resultID: id * 10 + 1, resultName: 'Halbzeit', pointsTeam1: 0, pointsTeam2: 0, resultOrderID: 1, resultTypeID: 1, resultDescription: 'Ergebnis nach Ende der ersten Halbzeit' }, { resultID: id * 10 + 2, resultName: 'Endergebnis', pointsTeam1: end[0], pointsTeam2: end[1], resultOrderID: 2, resultTypeID: 2, resultDescription: 'Ergebnis nach Ende der offiziellen Spielzeit' }] : [], goals: [], location: { locationID: 1, locationCity: 'Beispielstadt', locationStadium: 'Beispielarena' }, numberOfViewers: end ? 50000 : null });

const createOpenligadbApi = () => {
  const a = team(40, 'FC Beispiel', 'Beispiel'); const b = team(41, 'SV Muster', 'Muster');
  const matches = [match(72001, '2026-12-19', a, b, [2, 1]), match(72002, '2026-12-27', b, a, null)];
  const handler = (req) => {
    if (req.path === '/getavailableleagues') return { json: [{ leagueId: 5001, leagueName: 'Bundesliga 2026/2027', leagueShortcut: 'bl1', leagueSeason: '2026', sport: { sportId: 1, sportName: 'Fußball' } }, { leagueId: 5002, leagueName: '2. Bundesliga 2026/2027', leagueShortcut: 'bl2', leagueSeason: '2026', sport: { sportId: 1, sportName: 'Fußball' } }] };
    const m = /^\/(getavailableteams|getmatchdata|getbltable|getlastchangedate)\/([^/]+)\/(\d{4})$/.exec(req.path);
    if (!m || m[2] !== 'bl1' || m[3] !== '2026') return { status: 404, json: { title: 'Not Found', status: 404 } };
    if (m[1] === 'getlastchangedate') return { json: '2026-12-27T17:25:13.537' };
    if (m[1] === 'getavailableteams') return { json: [a, b] };
    if (m[1] === 'getmatchdata') return { json: matches };
    const done = matches.filter((x) => x.matchIsFinished).length;
    return { json: [{ teamInfoId: 40, teamName: a.teamName, shortName: a.shortName, teamIconUrl: a.teamIconUrl, points: 3 * done, opponentGoals: 1, goals: 2, matches: done, won: done, lost: 0, draw: 0, goalDiff: 1 }, { teamInfoId: 41, teamName: b.teamName, shortName: b.shortName, teamIconUrl: b.teamIconUrl, points: 0, opponentGoals: 2, goals: 1, matches: done, won: 0, lost: done, draw: 0, goalDiff: -1 }] };
  };
  return { handler, advance: () => { matches[1] = match(72002, '2026-12-27', b, a, [1, 1]); } };
};

module.exports = { createOpenligadbApi, ORIGIN };
