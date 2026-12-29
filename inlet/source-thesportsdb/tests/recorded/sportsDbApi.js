'use strict';
// Recorded TheSportsDB v1 API for the tests, written by hand in the shape of
// its documentation (www.thesportsdb.com/documentation); NOT captured from the
// real API. Every value in it is made up.
//
// The key is part of the path (/api/v1/json/<key>/...). Answers are
// { leagues | seasons | teams | events: [...] } with numbers as text, and
// null instead of a list when nothing matches. How a wrong key is answered is
// assumed here (HTTP 404).

const ORIGIN = 'https://www.thesportsdb.com';
const KEY = '123';

const createSportsDbApi = () => {
  let rounds = 1;
  let calls = 0;
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    const m = req.path.match(/^\/api\/v1\/json\/([^/]+)\/([a-z_]+\.php)$/);
    if (!m || m[1] !== KEY) return { status: 404, text: '' };
    if (calls === 4) return { status: 429, text: 'Too Many Requests' };
    const id = q.get('id');
    const known = ['4328', '4387'];
    if (m[2] === 'all_leagues.php') return { json: { leagues: [{ idLeague: '4328', strLeague: 'English Premier League', strSport: 'Soccer', strLeagueAlternate: 'Premier League, EPL' }, { idLeague: '4387', strLeague: 'NBA', strSport: 'Basketball', strLeagueAlternate: 'National Basketball Association' }, { idLeague: '4391', strLeague: 'NFL', strSport: 'American Football', strLeagueAlternate: '' }] } };
    if (!known.includes(id)) return { json: { [m[2] === 'eventsseason.php' ? 'events' : m[2] === 'search_all_seasons.php' ? 'seasons' : 'teams']: null } };
    if (m[2] === 'search_all_seasons.php') return { json: { seasons: [{ strSeason: '2024-2025' }, { strSeason: '2025-2026' }] } };
    if (m[2] === 'lookup_all_teams.php') return { json: { teams: [1, 2].map((k) => ({ idTeam: `${id}${k}`, strTeam: `Team ${id}-${k}`, strTeamShort: `T${k}`, strAlternate: '', intFormedYear: String(1880 + k), strSport: id === '4328' ? 'Soccer' : 'Basketball', strLeague: 'L', idLeague: id, strStadium: 'Ground', strLocation: 'Town', intStadiumCapacity: '40000', strCountry: 'England', strGender: 'Male', strWebsite: 'www.example.com', strBadge: 'https://example.com/b.png', strLogo: null })) } };
    if (m[2] === 'eventsseason.php') {
      if (q.get('s') !== '2025-2026') return { json: { events: null } };
      const ev = [];
      for (let r = 1; r <= rounds + 1; r += 1) {
        const played = r <= rounds;
        ev.push({ idEvent: `${id}0${r}`, strEvent: `Team ${id}-1 vs Team ${id}-2`, strSeason: '2025-2026', idLeague: id, strLeague: 'L', idHomeTeam: `${id}1`, strHomeTeam: `Team ${id}-1`, idAwayTeam: `${id}2`, strAwayTeam: `Team ${id}-2`, intHomeScore: played ? String(r) : null, intAwayScore: played ? '0' : null, intRound: String(r), intSpectators: played ? '39000' : null, dateEvent: `2026-12-${String(19 + r).padStart(2, '0')}`, strTime: '15:00:00', strTimestamp: `2026-12-${String(19 + r).padStart(2, '0')}T15:00:00`, strVenue: 'Ground', strCountry: 'England', strStatus: played ? 'Match Finished' : 'Not Started', strPostponed: 'no' });
      }
      return { json: { events: ev } };
    }
    return { status: 404, text: '' };
  };
  return { handler, advance: () => { rounds = 2; }, KEY };
};

module.exports = { createSportsDbApi, ORIGIN, KEY };
