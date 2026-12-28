'use strict';
// Code the PurpleAir config cannot say on its own.
//
// - rows: PurpleAir answers with a list of field names and each record as a
//   list of values in that order; this names them.
// - readHistory: /sensors/{index}/history takes at most a set span of time in
//   one question (14 days for hourly averages, 2 days for 10-minute ones); this
//   reads one span at a time, for each sensor, from where the read starts.

const rows = (body) => {
  const fields = (body && body.fields) || [];
  return ((body && body.data) || []).map((r) => Object.fromEntries(fields.map((f, i) => [f, r[i] ?? null])));
};

const SPAN = { 10: 2, 30: 7, 60: 14, 360: 90, 1440: 365 };
const DAY = 86400;
async function* readHistory({ config, start, slice, send }) {
  const average = Number(config.average || 60);
  const span = (SPAN[average] || 14) * DAY;
  const end = Math.floor(Date.now() / 1000);
  let from = Math.floor((start ? Date.parse(start) : (end - 7 * DAY) * 1000) / 1000);
  while (from < end) {
    const to = Math.min(from + span, end);
    const res = await send({ path: `/sensors/${slice.value}/history`, query: { start_timestamp: from, end_timestamp: to, average, fields: 'humidity,temperature,pressure,pm1.0_atm,pm2.5_atm,pm2.5_cf_1,pm10.0_atm,pm2.5_alt' } }); // eslint-disable-line no-await-in-loop
    for (const r of rows(res.body)) yield { ...r, sensor_index: Number(slice.value) };
    from = to;
  }
}

module.exports = { rows, readHistory };
