'use strict';
// Recorded football-data.org API v4 for the tests, written by hand in the
// shape of its documentation (docs.football-data.org); NOT captured from the
// real API. Every value in it is made up.
//
// The token goes in the X-Auth-Token header. /competitions answers {
// competitions }; /competitions/{code}/teams, /matches, /standings (list of
// { stage, type, group, table }) and /scorers take season and answer with that
// list. A bad token answers 400 { message, errorCode }; a competition outside
// the plan 403.

const ORIGIN = 'https://api.football-data.org';
const TOKEN = 'fd0123456789abcdef0123456789ab';

const createFootballApi = () => {
  let played = false;
  let calls = 0;
  const team = (id, name, tla) => ({ id, name, shortName: name.split(' ')[0], tla, crest: `https://crests.football-data.org/${id}.png`, address: 'Somewhere', website: 'http://example.com', founded: 1880 + id, clubColors: 'Red / White', venue: `${name} Stadium`, coach: { id: id * 10, name: `Coach ${tla}` }, lastUpdated: '2026-12-01T10:00:00Z' });
  const match = (id, code, h, a, date, done) => ({ area: {}, competition: { code }, season: { id: code === 'PL' ? 2400 : 2401 }, id, utcDate: date, status: done ? 'FINISHED' : 'TIMED', matchday: 18, stage: code === 'PL' ? 'REGULAR_SEASON' : 'LEAGUE_STAGE', group: null, lastUpdated: done ? '2026-12-28T00:00:00Z' : '2026-12-20T00:00:00Z', homeTeam: { id: h.id, name: h.name }, awayTeam: { id: a.id, name: a.name }, score: { winner: done ? 'HOME_TEAM' : null, duration: 'REGULAR', fullTime: { home: done ? 2 : null, away: done ? 1 : null }, halfTime: { home: done ? 1 : null, away: done ? 0 : null } }, referees: [] });
  const T = { PL: [team(57, 'Arsenal FC', 'ARS'), team(65, 'Manchester City FC', 'MCI')], CL: [team(86, 'Real Madrid CF', 'RMA')] };
  const handler = (req) => {
    const q = req.query;
    if (req.headers['x-auth-token'] !== TOKEN) return { status: 400, json: { message: 'Your API token is invalid.', errorCode: 400 } };
    calls += 1;
    if (calls === 4) return { status: 429, json: { message: 'You reached your request limit. Wait 60 seconds.', errorCode: 429 } };
    if (q.get('season') && !/^\d{4}$/.test(q.get('season'))) return { status: 400, json: { message: 'season must be a year', errorCode: 400 } };
    if (req.path === '/v4/competitions') return { json: { count: 2, filters: {}, competitions: [{ id: 2021, area: { id: 2072, name: 'England', code: 'ENG' }, name: 'Premier League', code: 'PL', type: 'LEAGUE', emblem: 'https://crests.football-data.org/PL.png', plan: 'TIER_ONE', currentSeason: { id: 2400, startDate: '2026-08-15', endDate: '2027-05-23', currentMatchday: 18, winner: null }, numberOfAvailableSeasons: 30, lastUpdated: '2026-12-01T00:00:00Z' }, { id: 2001, area: { id: 2077, name: 'Europe', code: 'EUR' }, name: 'UEFA Champions League', code: 'CL', type: 'CUP', emblem: '', plan: 'TIER_ONE', currentSeason: { id: 2401, startDate: '2026-09-15', endDate: '2027-05-29', currentMatchday: 6, winner: null }, numberOfAvailableSeasons: 40, lastUpdated: '2026-12-01T00:00:00Z' }] } };
    const m = req.path.match(/^\/v4\/competitions\/([A-Z0-9]+)(?:\/([a-z]+))?$/);
    if (!m) return { status: 404, json: { message: 'The resource you are looking for does not exist.', errorCode: 404 } };
    if (!T[m[1]]) return { status: 403, json: { message: 'The resource you are looking for is restricted and apparently not within your permissions.', errorCode: 403 } };
    const code = m[1]; const t = T[code];
    if (!m[2]) return { json: { id: code === 'PL' ? 2021 : 2001, area: { name: code === 'PL' ? 'England' : 'Europe' }, name: code === 'PL' ? 'Premier League' : 'UEFA Champions League', code } };
    if (m[2] === 'teams') return { json: { count: t.length, competition: { code }, season: {}, teams: t } };
    if (m[2] === 'matches') return { json: { filters: {}, resultSet: {}, competition: { code }, matches: code === 'PL' ? [match(500, 'PL', t[0], t[1], '2026-12-20T15:00:00Z', true), match(501, 'PL', t[1], t[0], '2026-12-27T17:30:00Z', played)] : [match(600, 'CL', t[0], t[0], '2026-12-10T20:00:00Z', true)] } };
    if (m[2] === 'standings') return { json: { competition: { code }, season: { id: code === 'PL' ? 2400 : 2401 }, standings: [{ stage: code === 'PL' ? 'REGULAR_SEASON' : 'LEAGUE_STAGE', type: 'TOTAL', group: null, table: t.map((x, i) => ({ position: i + 1, team: { id: x.id, name: x.name }, playedGames: 18, form: 'W,W,D', won: 12 - i, draw: 3, lost: 3 + i, points: 39 - 3 * i, goalsFor: 35, goalsAgainst: 15 + i, goalDifference: 20 - i })) }] } };
    if (m[2] === 'scorers') return { json: { count: 1, competition: { code }, season: {}, scorers: code === 'PL' ? [{ player: { id: 1, name: 'A Striker', nationality: 'Norway', section: 'Centre-Forward' }, team: { id: 65, name: 'Manchester City FC' }, playedMatches: 18, goals: played ? 20 : 19, assists: 3, penalties: 4 }, { player: { id: 2, name: 'A Winger', nationality: 'England', section: 'Right Winger' }, team: { id: 57, name: 'Arsenal FC' }, playedMatches: 17, goals: 10, assists: null, penalties: null }] : [] } };
    return { status: 404, json: { message: 'Not found', errorCode: 404 } };
  };
  return { handler, advance: () => { played = true; } };
};

module.exports = { createFootballApi, ORIGIN, TOKEN };
