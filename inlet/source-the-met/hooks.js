'use strict';
// Code The Met Collection config cannot say on its own.
//
// The API lists object IDs only (/objects?metadataDate= for objects whose
// record changed since a day, /search?q= for a search) and gives each object
// at /objects/{id}, so these read hooks ask for the list and then each
// object, in ID order. An ID the list gives but the object address no longer
// has (a 404) is skipped.

const ids = (res) => ((res && res.body && res.body.objectIDs) || []).filter((id) => Number.isInteger(id)).sort((a, b) => a - b);

async function* each(list, send) {
  for (const id of list) {
    let res;
    try {
      res = await send({ path: `/objects/${id}` }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 404) continue; // eslint-disable-line no-continue
      throw error;
    }
    if (res && res.body && res.body.objectID) yield res.body;
  }
}

async function* metChanged({ vars, start, send }) {
  const day = String(start || '').slice(0, 10);
  const query = { metadataDate: day || null, departmentIds: (vars && vars.departments) || null };
  yield* each(ids(await send({ path: '/objects', query })), send);
}

async function* metSearch({ config, vars, send }) {
  const dept = String((vars && vars.departments) || '').split('|')[0];
  const query = { q: String(config.search_query || '').trim(), departmentId: dept || null };
  yield* each(ids(await send({ path: '/search', query })), send);
}

module.exports = { metChanged, metSearch };
