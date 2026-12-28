'use strict';
// Code the FoodData Central config cannot say on its own.
//
// - usDate: the abridged food list writes publicationDate as M/D/YYYY (such as
//   4/1/2019); this makes it YYYY-MM-DD, and passes ISO dates through.

const usDate = (text) => {
  if (text === null || text === undefined || text === '') return null;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(text).trim());
  if (!m) return String(text).slice(0, 10);
  return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
};

module.exports = { usDate };
