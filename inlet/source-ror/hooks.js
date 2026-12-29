'use strict';
// Code the ROR config cannot say on its own.
//
// rorFilter writes ROR's filter parameter (types:education,
// locations.geonames_details.country_code:MK, status:active) from the
// settings; rorName picks the display name out of the names list, and
// rorLink the first link of a type.

const list = (text) => String(text ?? '').split(',').map((x) => x.trim()).filter(Boolean);

const rorFilter = (countries, types, inactive) => {
  const parts = [
    ...list(types).map((t) => `types:${t.toLowerCase()}`),
    ...list(countries).map((c) => `locations.geonames_details.country_code:${c.toUpperCase()}`),
    ...(inactive ? [] : ['status:active']),
  ];
  return parts.length ? parts.join(',') : null;
};

const rorName = (names) => {
  const all = Array.isArray(names) ? names : [];
  const pick = all.find((n) => (n.types || []).includes('ror_display')) || all.find((n) => (n.types || []).includes('label')) || all[0];
  return pick ? pick.value : null;
};

const rorLink = (links, type) => {
  const found = (Array.isArray(links) ? links : []).find((l) => l.type === type);
  return found ? found.value : null;
};

module.exports = { rorFilter, rorName, rorLink };
