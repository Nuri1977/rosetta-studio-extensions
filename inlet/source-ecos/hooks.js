'use strict';
// Code the ECOS config cannot say on its own.
//
// - rows: an ECOS answer is { <ServiceName>: { list_total_count, row: [...] } },
//   or, in an HTTP 200 answer, { RESULT: { CODE, MESSAGE } }. INFO-200 means
//   there is no data, which reads as no records; any other code stops the
//   read with ECOS's message.
// - ecosTime: ECOS takes periods as YYYYMMDD (D), YYYYMM (M), YYYYQn (Q),
//   YYYYSn (S) or YYYY (A); this writes a time in the series' cycle.
// - ecosDay: the first day of a period that ECOS wrote that way.

const rows = (body) => {
  if (body && body.RESULT) {
    if (body.RESULT.CODE === 'INFO-200') return [];
    throw new Error(`ECOS refused the request: ${body.RESULT.MESSAGE || 'no reason given'} (${body.RESULT.CODE})`);
  }
  const top = Object.values(body || {}).find((v) => v && Array.isArray(v.row));
  return top ? top.row : [];
};

const pad = (n) => String(n).padStart(2, '0');
const ecosTime = (t, cycle) => {
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear(); const m = d.getUTCMonth() + 1;
  switch (String(cycle).toUpperCase()) {
    case 'D': return `${y}${pad(m)}${pad(d.getUTCDate())}`;
    case 'M': return `${y}${pad(m)}`;
    case 'Q': return `${y}Q${Math.ceil(m / 3)}`;
    case 'S': return `${y}S${m <= 6 ? 1 : 2}`;
    default: return String(y);
  }
};

const ecosDay = (time) => {
  const s = String(time ?? '').trim();
  let m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{4})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-01`;
  m = s.match(/^(\d{4})Q([1-4])$/);
  if (m) return `${m[1]}-${pad((Number(m[2]) - 1) * 3 + 1)}-01`;
  m = s.match(/^(\d{4})S([12])$/);
  if (m) return `${m[1]}-${m[2] === '1' ? '01' : '07'}-01`;
  m = s.match(/^(\d{4})$/);
  return m ? `${m[1]}-01-01` : null;
};

module.exports = { rows, ecosTime, ecosDay };
