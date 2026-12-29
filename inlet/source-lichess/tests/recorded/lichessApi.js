'use strict';
// Recorded Lichess API for the tests, written by hand in the shape of its
// documentation (lichess.org/api); NOT captured from the real API. Every
// value in it is made up.
//
// Public reads need no token. An unknown user is HTTP 404 { error }. Times
// are milliseconds. /games/user/<name> streams newline-delimited JSON (with
// accept: application/x-ndjson) and takes since (ms, by game start) and
// sort=dateAsc. rating-history gives points as [year, month from 0, day, rating].

const ORIGIN = 'https://lichess.org';
const USERS = ['alice', 'bob'];

const createLichessApi = () => {
  let games = 3;
  let calls = 0;
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'Too many requests. Try again later.' } };
    let m = req.path.match(/^\/api\/user\/([^/]+)(\/rating-history)?$/);
    if (m) {
      const u = m[1].toLowerCase();
      if (!USERS.includes(u)) return { status: 404, json: { error: 'Not found' } };
      if (m[2]) return { json: [{ name: 'Blitz', points: [[2026, 10, 30, 2100], [2026, 11, 20, 2150]] }, { name: 'Rapid', points: [[2026, 11, 1, 1900]] }, { name: 'Puzzles', points: [] }] };
      return { json: { id: u, username: u === 'alice' ? 'Alice' : 'Bob', perfs: { blitz: { games: 500, rating: 2150, rd: 45, prog: 12 }, rapid: { games: 40, rating: 1900, rd: 60, prog: -5 } }, title: u === 'alice' ? 'FM' : undefined, createdAt: 1600000000000, seenAt: 1766900000000, profile: { flag: 'NO', location: 'Testville', bio: 'Made up', fideRating: 2200 }, playTime: { total: 3600000, tv: 0 }, url: `https://lichess.org/@/${u}`, count: { all: 540, rated: 500, win: 300, loss: 200, draw: 40 }, patron: false, verified: false } };
    }
    m = req.path.match(/^\/api\/games\/user\/([^/]+)$/);
    if (m) {
      const u = m[1].toLowerCase();
      if (!USERS.includes(u)) return { status: 404, json: { error: 'Not found' } };
      if (req.headers.accept !== 'application/x-ndjson' || q.get('sort') !== 'dateAsc') return { status: 400, text: 'expects ndjson, oldest first' };
      const since = Number(q.get('since') || 0);
      const rows = Array.from({ length: games }, (_, k) => { const at = Date.UTC(2026, 11, 20 + k, 18); return { id: `${u.slice(0, 2)}gm${k}abcd`, rated: true, variant: 'standard', speed: 'blitz', perf: 'blitz', createdAt: at, lastMoveAt: at + 400000, status: k === 1 ? 'draw' : 'resign', source: 'pool', players: { white: { user: { name: u, id: u }, rating: 2150 + k, ratingDiff: 5 }, black: { user: { name: 'someone', id: 'someone' }, rating: 2100, ratingDiff: -5 } }, ...(k === 1 ? {} : { winner: 'white' }), opening: { eco: 'C20', name: "King's Pawn Game", ply: 2 }, moves: 'e4 e5 Qh5', clock: { initial: 180, increment: 2, totalTime: 260 } }; }).filter((g) => g.createdAt >= since);
      return { text: rows.map((g) => JSON.stringify(g)).join('\n') + (rows.length ? '\n' : '') };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { games = 5; } };
};

module.exports = { createLichessApi, ORIGIN };
