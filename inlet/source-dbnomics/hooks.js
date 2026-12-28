'use strict';
// Code the DBnomics config cannot say on its own.
//
// - observations: /v22/series?observations=1 gives each series with its
//   observations as parallel lists (period, period_start_day, value), and a
//   missing value as the text "NA". This turns them into one record per
//   series and period, from the start of the read on.

const observations = (body, scope) => {
  const from = scope && scope.start ? Date.parse(scope.start) : NaN;
  const docs = (body && body.series && body.series.docs) || [];
  const out = [];
  for (const d of docs) {
    const id = `${d.provider_code}/${d.dataset_code}/${d.series_code}`;
    const period = d.period || [];
    for (let i = 0; i < period.length; i += 1) {
      const day = (d.period_start_day || [])[i];
      if (Number.isFinite(from) && Date.parse(day) < from) continue; // eslint-disable-line no-continue
      const v = (d.value || [])[i];
      out.push({ series_id: id, provider_code: d.provider_code, dataset_code: d.dataset_code, series_code: d.series_code, period: period[i], period_start_day: day, value: v === 'NA' || v === null || v === undefined ? null : Number(v) });
    }
  }
  return out;
};

module.exports = { observations };
