'use strict';
// Recorded Chess.com Published-Data API for the tests, written by hand in the
// shape of its documentation (www.chess.com/news/view/published-data-api);
// NOT captured from the real API. Every value in it is made up.
//
// No key. An unknown player is HTTP 404 { code: 0, message }. Times are
// seconds. /player/<u>/games/archives lists one address per month, and each
// month (/player/<u>/games/YYYY/MM) answers { games: [...] }.

const ORIGIN = 'https://api.chess.com';
const B = 'https://api.chess.com/pub';
const PLAYERS = { alice: 1001, bob: 1002 };

const createChessApi = () => {
  let months = 2;
  let calls = 0;
  const gone = (u) => ({ status: 404, json: { code: 0, message: `User "${u}" not found.` } });
  const handler = (req) => {
    calls += 1;
    if (calls === 4) return { status: 429, json: { code: 0, message: 'Too many requests' } };
    const m = req.path.match(/^\/pub\/player\/([^/]+)(\/.*)?$/);
    if (!m) return { status: 404, json: { code: 0, message: 'Not found' } };
    const u = m[1]; const rest = m[2] || '';
    if (!PLAYERS[u]) return gone(u);
    if (!rest) return { json: { '@id': `${B}/player/${u}`, url: `https://www.chess.com/member/${u}`, username: u, player_id: PLAYERS[u], name: `${u} Test`, title: u === 'alice' ? 'GM' : undefined, followers: 10, country: `${B}/country/${u === 'alice' ? 'US' : 'NO'}`, last_online: 1766900000, joined: 1300000000, status: 'premium', is_streamer: false, verified: false, league: 'Champion', avatar: `https://example.com/${u}.png` } };
    if (rest === '/stats') return { json: { chess_blitz: { last: { rating: 2500 + PLAYERS[u] % 10, date: 1766800000, rd: 50 }, best: { rating: 2600, date: 1700000000, game: '' }, record: { win: 100, loss: 50, draw: 10 } }, chess_rapid: { last: { rating: 2400, date: 1766700000, rd: 60 }, best: { rating: 2450, date: 1710000000 }, record: { win: 20, loss: 5, draw: 3 } }, tactics: { highest: { rating: 3000, date: 1650000000 }, lowest: { rating: 400, date: 1500000000 } }, fide: 2550 } };
    const all = ['2026/09', '2026/10', '2026/11', '2026/12'].slice(0, months + 1);
    if (rest === '/games/archives') return { json: { archives: all.map((ym) => `${B}/player/${u}/games/${ym}`) } };
    const g = rest.match(/^\/games\/(\d{4})\/(\d{2})$/);
    if (g && all.includes(`${g[1]}/${g[2]}`)) {
      const [y, mo] = [Number(g[1]), Number(g[2])];
      const n = mo === 12 && months > 2 ? 3 : 2;
      return { json: { games: Array.from({ length: n }, (_, k) => { const end = Date.UTC(y, mo - 1, 10 + k) / 1000; return { url: `https://www.chess.com/game/live/${u}${y}${mo}${k}`, pgn: '[Event "Live Chess"]\n1. e4 e5 *', time_control: '180', end_time: end, start_time: end - 600, rated: true, accuracies: { white: 90.5, black: 85.25 }, tcn: 'mC0K', uuid: `${u}-${y}-${mo}-${k}`, initial_setup: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', fen: '8/8/8/8/8/8/8/8 w - -', time_class: 'blitz', rules: 'chess', eco: 'https://www.chess.com/openings/Kings-Pawn', white: { rating: 2500, result: 'win', username: u, uuid: 'w' }, black: { rating: 2400, result: 'resigned', username: 'someone', uuid: 'b' } }; }) } };
    }
    return { status: 404, json: { code: 0, message: 'Data provider not found for key' } };
  };
  return { handler, advance: () => { months = 3; } };
};

module.exports = { createChessApi, ORIGIN };
