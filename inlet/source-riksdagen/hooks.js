'use strict';
// Code the Riksdagen open data config cannot say on its own.
//
// - documents, members, speeches: the JSON answers put the rows at
//   dokumentlista.dokument, personlista.person and anforandelista.anforande,
//   which is a list, one object when there is a single row, or missing when
//   there are none; these always give a list. Dates and numbers come as text.

const rows = (outer, inner) => (body) => {
  const v = body && body[outer] && body[outer][inner];
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
};

module.exports = { documents: rows('dokumentlista', 'dokument'), members: rows('personlista', 'person'), speeches: rows('anforandelista', 'anforande') };
