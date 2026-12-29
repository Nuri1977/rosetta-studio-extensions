'use strict';
// What the Status.io config cannot say: incident and maintenance lists come
// as one object of lists (active_incidents, resolved_incidents, ...), so the
// lists are put together, each record marked with the list it came from.

exports.allLists = (body) => {
  const result = (body && body.result) || {};
  if (Array.isArray(result)) return result;
  const out = [];
  for (const [list, rows] of Object.entries(result)) if (Array.isArray(rows)) for (const r of rows) out.push({ ...r, list });
  return out;
};
