'use strict';
// Recorded NHL web API for the tests, written by hand in the shape of the
// public API at api-web.nhle.com/v1 (standings/now, schedule/now,
// score/{date} and roster/{team}/current) as the NHL's web site uses it; NOT
// captured from the real service. The games and players in it are made up.

const ORIGIN = 'https://api-web.nhle.com';
const P = '/v1';
const t = (id, abbrev, score) => ({ id, abbrev, ...(score === undefined ? {} : { score }), placeName: { default: abbrev } });
const g = (id, day, home, away, state) => ({ id, season: 20262027, gameType: 2, gameDate: day, venue: { default: 'Scotiabank Arena' }, startTimeUTC: `${day}T00:00:00Z`, gameState: state, gameScheduleState: 'OK', homeTeam: home, awayTeam: away, period: state === 'FUT' ? undefined : 3 });

const createNhlApi = () => {
  const scores = {
    '2026-12-20': [g(2026020501, '2026-12-20', t(10, 'TOR', 4), t(8, 'MTL', 2), 'OFF')],
    '2026-12-21': [g(2026020510, '2026-12-21', t(6, 'BOS', 1), t(10, 'TOR', 3), 'OFF'), g(2026020511, '2026-12-21', t(8, 'MTL', 5), t(9, 'OTT', 4), 'OFF')],
  };
  const player = (id, first, last, num, pos) => ({ id, headshot: `https://assets.nhle.com/mugs/nhl/20262027/TOR/${id}.png`, firstName: { default: first }, lastName: { default: last }, sweaterNumber: num, positionCode: pos, shootsCatches: 'L', heightInInches: 73, weightInPounds: 200, birthDate: '1998-03-04', birthCity: { default: 'Toronto' }, birthCountry: 'CAN' });
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/standings/now') return { json: { wildCardIndicator: true, standingsDateTimeUtc: '2026-12-27T13:00:00Z', standings: [{ date: '2026-12-27', seasonId: 20262027, teamAbbrev: { default: 'TOR' }, teamName: { default: 'Toronto Maple Leafs', fr: 'Maple Leafs de Toronto' }, conferenceName: 'Eastern', divisionName: 'Atlantic', gamesPlayed: 36, wins: 22, losses: 10, otLosses: 4, regulationWins: 18, points: 48, pointPctg: 0.666667, goalFor: 120, goalAgainst: 95, goalDifferential: 25, leagueSequence: 3, streakCode: 'W', streakCount: 2 }, { date: '2026-12-27', seasonId: 20262027, teamAbbrev: { default: 'MTL' }, teamName: { default: 'Montréal Canadiens' }, conferenceName: 'Eastern', divisionName: 'Atlantic', gamesPlayed: 35, wins: 17, losses: 14, otLosses: 4, regulationWins: 13, points: 38, pointPctg: 0.542857, goalFor: 105, goalAgainst: 108, goalDifferential: -3, leagueSequence: 15, streakCode: 'L', streakCount: 1 }] } };
    if (op === '/schedule/now') return { json: { nextStartDate: '2027-01-03', previousStartDate: '2026-12-20', gameWeek: [{ date: '2026-12-27', dayAbbrev: 'SUN', numberOfGames: 1, games: [g(2026020550, '2026-12-27', t(10, 'TOR'), t(6, 'BOS'), 'FUT')] }, { date: '2026-12-28', dayAbbrev: 'MON', numberOfGames: 0, games: [] }] } };
    let m = /^\/score\/(\d{4}-\d{2}-\d{2})$/.exec(op);
    if (m) return { json: { prevDate: '', currentDate: m[1], nextDate: '', games: scores[m[1]] || [] } };
    m = /^\/roster\/([A-Z]{3})\/current$/.exec(op);
    if (m) {
      if (m[1] !== 'TOR') return { status: 404, json: { message: 'Not found' } };
      return { json: { forwards: [player(8478483, 'Mitch', 'Example', 16, 'R')], defensemen: [player(8476853, 'Morgan', 'Sample', 44, 'D')], goalies: [player(8479361, 'Joseph', 'Test', 35, 'G')] } };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { scores['2026-12-22'] = [g(2026020520, '2026-12-22', t(9, 'OTT', 2), t(10, 'TOR', 2), 'OFF')]; } };
};

module.exports = { createNhlApi, ORIGIN };
