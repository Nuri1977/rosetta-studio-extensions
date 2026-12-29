'use strict';
// Code the BART config cannot say on its own.
//
// - advisories(body): the advisories answer (root.bsa) puts the id in "@id"
//   and the texts inside { "#cdata-section": ... }; this gives plain fields.

const text = (v) => (v && typeof v === 'object' ? v['#cdata-section'] ?? '' : v ?? '');
const advisories = (body) => {
  const list = body && body.root ? [].concat(body.root.bsa || []) : [];
  return list.map((a) => ({ id: a['@id'] || '', station: a.station || '', type: a.type || '', description: text(a.description), sms_text: text(a.sms_text), posted: a.posted || '', expires: a.expires || '' }));
};

module.exports = { advisories };
