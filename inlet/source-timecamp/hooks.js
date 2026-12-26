'use strict';
// Code the TimeCamp config cannot say on its own.
//
// - values: GET /tasks answers one object keyed by task ID ({ "123": {...} })
//   rather than a list; this gives its values as the records.

exports.values = (body) => {
  if (Array.isArray(body)) return body;
  if (body && typeof body === 'object') return Object.values(body).filter((v) => v && typeof v === 'object');
  return [];
};
