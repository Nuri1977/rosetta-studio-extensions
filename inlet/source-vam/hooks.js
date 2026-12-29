'use strict';
// Code the V&A Collections config cannot say on its own.
//
// A search answer carries, beside its records, "clusters": for each facet
// (category, person, organisation, collection, gallery, style, place,
// object_type, technique, material ...) the most common terms with a count.
// vamFacets turns them into one row per facet and term.

const vamFacets = (body) => {
  const out = [];
  for (const [facet, c] of Object.entries((body && body.clusters) || {})) {
    for (const t of (c && c.terms) || []) if (t && t.id !== undefined && t.id !== null && t.id !== '') out.push({ facet, id: String(t.id), value: t.value, count: t.count });
  }
  return out;
};

module.exports = { vamFacets };
