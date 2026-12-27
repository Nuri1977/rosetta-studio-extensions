'use strict';
// What the Gravity Forms config cannot say: GET /forms answers an object keyed
// by form id, and an entry keeps its answers in keys named after field ids
// ("1", "2.3"), beside its own properties.

exports.formList = (body) => (body && typeof body === 'object' && !Array.isArray(body) ? Object.values(body) : body || []);

exports.answers = (entry) => {
  const out = {};
  for (const [k, v] of Object.entries(entry || {})) if (/^\d+(\.\d+)?$/.test(k)) out[k] = v;
  return out;
};
