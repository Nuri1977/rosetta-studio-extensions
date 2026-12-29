'use strict';
// Code the Banco de México config cannot say on its own.
//
// - dmy: the SIE API writes days as dd/mm/yyyy; this gives yyyy-mm-dd.
// - num: values are text with commas between thousands ("1,234.5678"), and
//   "N/E" where there is no figure; this gives a number, or null.

const dmy = (s) => {
  const m = String(s ?? '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
};

const num = (s) => {
  const t = String(s ?? '').replace(/,/g, '').trim();
  return t === '' || !/^-?\d+(\.\d+)?$/.test(t) ? null : Number(t);
};

module.exports = { dmy, num };
