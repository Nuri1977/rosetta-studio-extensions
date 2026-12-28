'use strict';
// Code the MET Norway Frost config cannot say on its own.
//
// - readObservations: /observations/v0.jsonld takes a time range and answers
//   HTTP 404 ("No data found") when a station has no values in it; this reads
//   30 days at a time from where the read starts, treats a 404 as no values,
//   and gives one record per value (Frost nests the values of each time).

const DAY = 86400000;
async function* readObservations({ config, start, slice, send }) {
  const end = Date.now();
  let from = start ? Date.parse(start) : end - 7 * DAY;
  const elements = String(config.elements || 'air_temperature').split(',').map((s) => s.trim()).filter(Boolean).join(',');
  while (from < end) {
    const to = Math.min(from + 30 * DAY, end);
    let res;
    try {
      res = await send({ path: '/observations/v0.jsonld', query: { sources: slice.value, elements, referencetime: `${new Date(from).toISOString()}/${new Date(to).toISOString()}` } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status !== 404) throw error;
      res = { body: { data: [] } };
    }
    for (const item of (res.body && res.body.data) || []) {
      for (const o of item.observations || []) {
        yield { source_id: item.sourceId, reference_time: item.referenceTime, element_id: o.elementId, value: o.value, unit: o.unit, time_offset: o.timeOffset, time_resolution: o.timeResolution, time_series_id: o.timeSeriesId, performance_category: o.performanceCategory, exposure_category: o.exposureCategory, quality_code: o.qualityCode, level: o.level ?? null };
      }
    }
    from = to;
  }
}

module.exports = { readObservations };
