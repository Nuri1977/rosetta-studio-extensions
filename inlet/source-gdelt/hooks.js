'use strict';
// Code the GDELT config cannot say on its own.
//
// - articles, timeline: GDELT answers a search it cannot run with a line of
//   plain text on HTTP 200 (such as "The specified phrase is too short.");
//   these stop the sync with that text. An empty result comes as {}.
//   timeline gives one record per point of each line ({ series, date, value }).

const json = (body) => {
  if (typeof body === 'string') {
    if (!body.trim()) return {};
    throw new Error(`GDELT refused the search: ${body.trim().slice(0, 200)}`);
  }
  return body || {};
};

const articles = (body) => json(body).articles || [];
const timeline = (body) => (json(body).timeline || []).flatMap((s) => (s.data || []).map((p) => ({ series: s.series, date: p.date, value: p.value })));

module.exports = { articles, timeline };
