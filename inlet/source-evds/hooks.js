'use strict';
// Code the EVDS config cannot say on its own.
//
// - dmy: EVDS takes days as dd-mm-yyyy in its startDate and endDate.
// - items: a data answer is { totalCount, items: [{ Tarih, <SERIES_CODE with
//   dots as underscores>: 'value', UNIXTIME }] }, one column per series. This
//   turns it into one record per series and period, with the period as a day
//   (dd-mm-yyyy, yyyy-m monthly, yyyy-Qn quarterly or yyyy yearly) and the
//   value as a number (empty when EVDS has none).

const pad = (n) => String(n).padStart(2, '0');
const dmy = (t) => { const d = new Date(t); return Number.isNaN(d.getTime()) ? null : `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`; };

const day = (p) => {
  const s = String(p ?? '').trim();
  let m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  m = s.match(/^(\d{4})-Q([1-4])$/i);
  if (m) return `${m[1]}-${pad((Number(m[2]) - 1) * 3 + 1)}-01`;
  m = s.match(/^(\d{4})-(\d{1,2})$/);
  if (m) return `${m[1]}-${pad(m[2])}-01`;
  m = s.match(/^(\d{4})$/);
  return m ? `${m[1]}-01-01` : null;
};

const items = (body, scope) => {
  const code = String((scope && scope.slice && scope.slice.value) || '');
  const field = code.replace(/\./g, '_');
  const out = [];
  for (const it of (body && body.items) || []) {
    const raw = it[field] ?? it[code];
    const v = raw === undefined || raw === null || raw === '' ? null : Number(String(raw).replace(/,/g, ''));
    out.push({ series_code: code, date: day(it.Tarih), period: it.Tarih, value: Number.isFinite(v) ? v : null });
  }
  return out;
};

module.exports = { dmy, items };
