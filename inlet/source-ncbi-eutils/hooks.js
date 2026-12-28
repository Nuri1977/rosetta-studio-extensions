'use strict';
// Code the NCBI E-utilities config cannot say on its own.
//
// - ncbiRecords: E-utilities finds records in two steps. For each time
//   window it runs ESearch (esearch.fcgi) for the search, limited to the
//   days the records entered the database (datetype=edat, mindate and
//   maxdate as YYYY/MM/DD), 200 IDs a page, and asks ESummary
//   (esummary.fcgi) for the summaries of each page of IDs. Each summary
//   becomes a record, with its entry date (from its history), DOI and PMC ID
//   (from its article IDs) and the whole summary as document.

const PAGE = 200;
const day = (t) => String(t || '').slice(0, 10).replace(/-/g, '/');
const when = (s) => {
  const m = /^(\d{4})\/(\d{2})\/(\d{2})(?: (\d{2}):(\d{2}))?/.exec(String(s || ''));
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4] || '00'}:${m[5] || '00'}:00Z` : null;
};

async function* ncbiRecords({ config, vars, slice, send }) {
  const common = { db: vars.db, retmode: 'json', tool: 'rosetta-inlet', email: config.email ? String(config.email).trim() : null };
  for (let retstart = 0; ; retstart += PAGE) {
    const found = await send({ path: '/esearch.fcgi', query: { ...common, term: vars.term, datetype: 'edat', mindate: day(slice.start), maxdate: day(slice.end), retmax: PAGE, retstart } }); // eslint-disable-line no-await-in-loop
    const result = (found && found.body && found.body.esearchresult) || {};
    if (result.ERROR) throw new Error(`NCBI refused the search: ${result.ERROR}`);
    const ids = result.idlist || [];
    if (!ids.length) return;
    const sums = await send({ path: '/esummary.fcgi', query: { ...common, id: ids.join(',') } }); // eslint-disable-line no-await-in-loop
    const res = (sums && sums.body && sums.body.result) || {};
    for (const uid of res.uids || ids) {
      const r = res[uid];
      if (r && !r.error) {
        const ids2 = Object.fromEntries((r.articleids || []).map((a) => [a.idtype, a.value]));
        const entrez = (r.history || []).find((h) => h.pubstatus === 'entrez');
        yield { ...r, db: vars.db, uid: String(r.uid || uid), doi: ids2.doi || null, pmcid: ids2.pmc || null, entrez_date: when(entrez && entrez.date), sort_pub_date: when(r.sortpubdate), document: r };
      }
    }
    if (retstart + PAGE >= Number(result.count || 0)) return;
  }
}

module.exports = { ncbiRecords };
