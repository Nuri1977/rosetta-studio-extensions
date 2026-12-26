'use strict';
// Code the Mautic config cannot say on its own.
//
// - values: Mautic's lists answer { total, <name>: { "<id>": {...}, ... } },
//   the records as an object keyed by ID (or an empty list when there are
//   none); this gives the records in the order they came.

exports.values = (body) => {
  if (!body || typeof body !== 'object') return [];
  const key = Object.keys(body).find((k) => k !== 'total' && body[k] && typeof body[k] === 'object');
  if (!key) return [];
  const v = body[key];
  return (Array.isArray(v) ? v : Object.values(v)).filter((r) => r && typeof r === 'object');
};
