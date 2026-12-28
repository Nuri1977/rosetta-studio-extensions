'use strict';
// Code the Czech National Bank config cannot say on its own.
//
// - months(from, to): the API answers one calendar month at a time
//   (yearMonth=2026-12), so the read is split into the months from the start
//   day to now, as YYYY-MM.

const months = (from, to) => {
  const a = new Date(from || to); const b = new Date(to);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return [];
  const out = [];
  for (let y = a.getUTCFullYear(), m = a.getUTCMonth(); y < b.getUTCFullYear() || (y === b.getUTCFullYear() && m <= b.getUTCMonth()); m += 1) {
    if (m === 12) { m = 0; y += 1; if (y > b.getUTCFullYear()) break; }
    out.push(`${y}-${String(m + 1).padStart(2, '0')}`);
  }
  return out;
};

module.exports = { months };
