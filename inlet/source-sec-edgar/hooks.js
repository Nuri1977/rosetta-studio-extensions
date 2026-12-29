'use strict';
// Code the SEC EDGAR config cannot say on its own.
//
// EDGAR's addresses take the CIK as 10 digits with leading zeros (secCiks,
// secCiksOk). The submissions answer gives the recent filings as columns
// (filings.recent.accessionNumber[], .form[] ...), which secFilings turns into
// one row per filing with its document address. The company facts answer
// nests facts.<taxonomy>.<concept>.units.<unit>[], which secFacts turns into
// one row per reported value (kept to the chosen concepts). The ticker file
// is an object keyed "0", "1" ..., which secTickers turns into a list.

const raw = (text) => String(text ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const secCiksOk = (text) => raw(text).every((s) => /^\d{1,10}$/.test(s));
const secCiks = (text) => (secCiksOk(text) ? raw(text).map((s) => s.padStart(10, '0')) : []);
const cikOf = (body) => String(Number(body && body.cik)).padStart(10, '0');

const secFilings = (body) => {
  const r = body && body.filings && body.filings.recent;
  if (!r || !Array.isArray(r.accessionNumber)) return [];
  const cik = cikOf(body);
  return r.accessionNumber.map((accn, i) => {
    const row = { cik };
    for (const [k, v] of Object.entries(r)) row[k] = Array.isArray(v) ? (v[i] === '' ? null : v[i]) : null;
    row.url = row.primaryDocument ? `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${String(accn).replace(/-/g, '')}/${row.primaryDocument}` : null;
    return row;
  });
};

const secFacts = (body, scope) => {
  const facts = (body && body.facts) || {};
  const keep = new Set(raw(scope && scope.config && scope.config.concepts));
  const cik = cikOf(body);
  const out = [];
  for (const [taxonomy, concepts] of Object.entries(facts)) {
    for (const [concept, c] of Object.entries(concepts || {})) {
      if (keep.size && !keep.has(concept)) continue; // eslint-disable-line no-continue
      for (const [unit, values] of Object.entries((c && c.units) || {})) {
        for (const v of values || []) {
          out.push({ row_key: [cik, taxonomy, concept, unit, v.accn, v.start ?? '', v.end, v.frame ?? ''].join('|'), cik, taxonomy, concept, label: c.label, unit, start: v.start ?? null, end: v.end, value: v.val, fy: v.fy, fp: v.fp, form: v.form, filed: v.filed, accn: v.accn, frame: v.frame ?? null });
        }
      }
    }
  }
  return out;
};

const secTickers = (body) => Object.values(body && typeof body === 'object' ? body : {}).filter((t) => t && t.ticker).map((t) => ({ cik: String(t.cik_str).padStart(10, '0'), ticker: t.ticker, title: t.title }));

module.exports = { secCiks, secCiksOk, secFilings, secFacts, secTickers };
