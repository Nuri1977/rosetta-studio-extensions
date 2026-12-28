'use strict';
// Recorded NCBI E-utilities answers for the tests, written by hand in the
// shape of the E-utilities documentation (ncbi.nlm.nih.gov/books/NBK25499);
// NOT captured from the real service. Every record in it is made up.
//
// einfo.fcgi lists databases (no db) or describes one (db=); esearch.fcgi
// takes db, term, datetype=edat, mindate, maxdate (YYYY/MM/DD), retmax and
// retstart and answers { esearchresult: { count, idlist } }; esummary.fcgi
// takes id=a,b and answers { result: { uids, [uid]: summary } }. Here 30
// records enter PubMed each day. A bad key is a 400 { error }.

const ORIGIN = 'https://eutils.ncbi.nlm.nih.gov';
const D = 86400000;
const PER_DAY = 30;

const createNcbiApi = (todayMs) => {
  let last = todayMs;
  const dayOf = (uid) => Math.floor((Number(uid) - 1) / PER_DAY);
  const fmt = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '/');
  const summary = (uid) => ({ uid, pubdate: '2026 Dec', epubdate: '2026 Dec 1', source: 'Nat Commun', authors: [{ name: 'Smith J', authtype: 'Author', clusterid: '' }, { name: 'Lee K', authtype: 'Author', clusterid: '' }], lastauthor: 'Lee K', title: `Gene editing study ${uid}.`, volume: '17', issue: '1', pages: '100', lang: ['eng'], issn: '2041-1723', essn: '2041-1723', pubtype: ['Journal Article'], articleids: [{ idtype: 'pubmed', idtypen: 1, value: uid }, { idtype: 'doi', idtypen: 3, value: `10.1038/s41467-026-${uid}` }, ...(Number(uid) % 2 ? [{ idtype: 'pmc', idtypen: 8, value: `PMC${uid}` }] : [])], history: [{ pubstatus: 'received', date: '2026/06/01 00:00' }, { pubstatus: 'entrez', date: `${fmt(dayOf(uid) * D)} 06:00` }], pmcrefcount: 2, fulljournalname: 'Nature communications', elocationid: `doi: 10.1038/s41467-026-${uid}`, sortpubdate: `${fmt(dayOf(uid) * D)} 00:00` });
  const handler = (req) => {
    if (req.query.get('api_key') !== null && req.query.get('api_key') !== 'good') return { status: 400, json: { error: 'API key invalid', api_key: req.query.get('api_key') } };
    if (req.query.get('tool') !== 'rosetta-inlet') return { status: 400, json: { error: 'test expects tool' } };
    const db = req.query.get('db');
    if (req.path === '/entrez/eutils/einfo.fcgi') {
      if (!db) return { json: { header: { type: 'einfo', version: '0.3' }, einforesult: { dblist: ['pubmed', 'protein', 'nuccore', 'pmc'] } } };
      if (db !== 'pubmed') return { json: { header: { type: 'einfo', version: '0.3' }, einforesult: { ERROR: 'Invalid DB name' } } };
      return { json: { header: { type: 'einfo', version: '0.3' }, einforesult: { dbinfo: [{ dbname: 'pubmed', menuname: 'PubMed', description: 'PubMed bibliographic record', dbbuild: 'Build-2026.12.28', count: '39000000', lastupdate: '2026/12/28 03:00', fieldlist: [
        { name: 'ALL', fullname: 'All Fields', description: 'All terms from all searchable fields', termcount: '300000000', isdate: 'N', isnumerical: 'N', singletoken: 'N', hierarchy: 'N', ishidden: 'N' },
        { name: 'EDAT', fullname: 'Entry Date', description: 'Date publication first accessible', termcount: '0', isdate: 'Y', isnumerical: 'N', singletoken: 'Y', hierarchy: 'N', ishidden: 'N' },
        { name: 'TIAB', fullname: 'Title/Abstract', description: 'Free text in title and abstract', termcount: '90000000', isdate: 'N', isnumerical: 'N', singletoken: 'N', hierarchy: 'N', ishidden: 'N' },
      ], linklist: [] }] } } };
    }
    if (db !== 'pubmed') return { status: 400, json: { error: 'test expects pubmed' } };
    if (req.path === '/entrez/eutils/esearch.fcgi') {
      if (req.query.get('datetype') !== 'edat' || !/^\d{4}\/\d{2}\/\d{2}$/.test(req.query.get('mindate') || '')) return { status: 400, json: { error: 'test expects edat and YYYY/MM/DD' } };
      const from = Date.parse(`${req.query.get('mindate').replace(/\//g, '-')}T00:00:00Z`) / D;
      const to = Math.min(Date.parse(`${req.query.get('maxdate').replace(/\//g, '-')}T00:00:00Z`), last) / D;
      const ids = [];
      for (let d = from; d <= to; d += 1) for (let k = 1; k <= PER_DAY; k += 1) ids.push(String(d * PER_DAY + k));
      ids.reverse();
      const retmax = Number(req.query.get('retmax') || 20); const retstart = Number(req.query.get('retstart') || 0);
      return { json: { header: { type: 'esearch', version: '0.3' }, esearchresult: { count: String(ids.length), retmax: String(Math.min(retmax, Math.max(ids.length - retstart, 0))), retstart: String(retstart), idlist: ids.slice(retstart, retstart + retmax), translationset: [], querytranslation: req.query.get('term') } } };
    }
    if (req.path === '/entrez/eutils/esummary.fcgi') {
      const ids = String(req.query.get('id') || '').split(',').filter(Boolean);
      if (ids.length > 200) return { status: 400, json: { error: 'too many ids' } };
      return { json: { header: { type: 'esummary', version: '0.3' }, result: { uids: ids, ...Object.fromEntries(ids.map((u) => [u, summary(u)])) } } };
    }
    return { status: 404, text: 'Not found' };
  };
  const advance = () => { last += D; };
  return { handler, advance };
};

module.exports = { createNcbiApi, ORIGIN };
