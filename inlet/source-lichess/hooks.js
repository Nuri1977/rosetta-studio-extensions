'use strict';
// Code the Lichess config cannot say on its own.
//
// - ndjson: games come as newline-delimited JSON, one game a line; this makes
//   one record of each line.
// - ratingPoints: rating history comes as [{ name, points: [[year, month
//   from 0, day, rating]] }]; this makes one record a point, with its date.

const ndjson = (body) => {
  if (Array.isArray(body)) return body;
  if (body && typeof body === 'object') return [body];
  return String(body || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));
};

const pad = (n) => String(n).padStart(2, '0');
const ratingPoints = (body) => (Array.isArray(body) ? body : []).flatMap((p) => (p.points || []).map(([y, m, d, rating]) => ({ perf: p.name, date: `${y}-${pad(m + 1)}-${pad(d)}`, rating })));

module.exports = { ndjson, ratingPoints };
