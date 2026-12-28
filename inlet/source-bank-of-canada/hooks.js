'use strict';
// Code the Bank of Canada Valet config cannot say on its own.
//
// - series, groups: the lists come as one object keyed by name
//   ({ series: { FXUSDCAD: { label, description, link } } }); these turn it
//   into one record per name.

const list = (key) => (body) => Object.entries((body && body[key]) || {}).map(([name, v]) => ({ name, label: v && v.label, description: v && v.description, link: v && v.link }));

module.exports = { series: list('series'), groups: list('groups') };
