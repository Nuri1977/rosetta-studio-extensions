'use strict';
// Code the Chess.com config cannot say on its own.
//
// - stats: a player's stats come as one object keyed by the kind of chess
//   (chess_blitz, chess_rapid, tactics, ...); this makes one record a kind.
// - archives: the archive list is { archives: [<address of one month>] };
//   this makes one record a month, with the month as YYYY-MM.
// - monthOf: the YYYY-MM of a time (ISO text, or seconds or milliseconds), to pick the monthly archives a read needs.

const stats = (body) => Object.entries(body || {}).filter(([, v]) => v && typeof v === 'object').map(([rules, v]) => ({
  rules, last: v.last, best: v.best, record: v.record, other: v.last ? undefined : v,
}));

const archives = (body) => ((body && body.archives) || []).map((url) => {
  const m = /\/(\d{4})\/(\d{2})\/?$/.exec(url);
  return { url, month: m ? `${m[1]}-${m[2]}` : null };
});

const monthOf = (time) => {
  if (time === null || time === undefined || time === '') return '0000-00';
  const n = typeof time === 'number' || /^\d+$/.test(String(time)) ? Number(time) : null;
  const d = n === null ? new Date(time) : new Date(n < 1e11 ? n * 1000 : n);
  return Number.isNaN(d.getTime()) ? '0000-00' : d.toISOString().slice(0, 7);
};

module.exports = { stats, archives, monthOf };
