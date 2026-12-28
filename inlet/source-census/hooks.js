'use strict';
// Code the Census Data API config cannot say on its own.
//
// - censusRows: the API answers a table as a list of lists, the first one
//   the column names (NAME, the variables, then the geography parts such as
//   state and county). This makes one record of each place and variable,
//   with the place's parts as geo_id (state:06/county:037).
// - censusVariables: reads each chosen variable's page
//   (/{year}/{dataset}/variables/{name}.json) for the year of the slice.

const censusRows = (body, scope) => {
  if (!Array.isArray(body) || body.length < 2 || !Array.isArray(body[0])) return [];
  const [head, ...rows] = body;
  const wanted = new Set(((scope && scope.vars && scope.vars.variables) || []).map(String));
  const year = Number(scope && scope.slice ? scope.slice.value : null);
  const dataset = scope && scope.vars ? scope.vars.dataset : null;
  const nameAt = head.indexOf('NAME');
  const geo = head.map((h, i) => [h, i]).filter(([h]) => h !== 'NAME' && !wanted.has(h));
  const out = [];
  for (const row of rows) {
    const parts = Object.fromEntries(geo.map(([h, i]) => [h, row[i]]));
    const geoId = geo.map(([h, i]) => `${h}:${row[i]}`).join('/');
    head.forEach((h, i) => {
      if (!wanted.has(h)) return;
      const text = row[i] === null || row[i] === undefined ? null : String(row[i]);
      const n = text === null || text === '' ? NaN : Number(text);
      out.push({ year, dataset, geo_id: geoId, geography: parts, name: nameAt < 0 ? null : row[nameAt], variable: h, value: Number.isFinite(n) && n > -100000000 ? n : null, value_text: text });
    });
  }
  return out;
};

async function* censusVariables({ vars, slice, send }) {
  for (const name of vars.variables || []) {
    const res = await send({ path: `/${slice.value}/${vars.dataset}/variables/${name}.json` }); // eslint-disable-line no-await-in-loop
    const v = res && res.body && typeof res.body === 'object' ? res.body : null;
    if (v) yield { ...v, name: v.name || name, year: Number(slice.value), dataset: vars.dataset, group: v.group || null, attributes: v.attributes || null };
  }
}

module.exports = { censusRows, censusVariables };
