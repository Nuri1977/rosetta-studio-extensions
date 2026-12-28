'use strict';
// Code the Wikimedia Pageviews config cannot say on its own.
//
// - day: the API gives a day as "YYYYMMDDHH" (or "YYYYMMDD"); this makes it
//   "YYYY-MM-DD".

const day = (ts) => {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(String(ts ?? ''));
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
};

module.exports = { day };
