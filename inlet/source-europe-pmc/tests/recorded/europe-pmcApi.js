'use strict';
// Recorded Europe PMC answers for the tests, written by hand in the shape of
// the Europe PMC RESTful web service documentation (europepmc.org/
// RestfulWebService, format=json, resultType=core); NOT captured from the
// real service. Every article and author in it is made up.
//
// /search is { version, hitCount, nextCursorMark, request,
// resultList: { result: [...] } }, paged with cursorMark (* first), at most
// 1000 a page. A search it cannot parse is a 400 { errMsg }.

const ORIGIN = 'https://www.ebi.ac.uk';
const DAY = 86400000;

const createEuropePmcApi = (today) => {
  let total = 1300;
  const day = (k) => new Date(today - (60 - Math.floor(k / 25)) * DAY).toISOString().slice(0, 10);
  const article = (k) => {
    const med = k % 4 !== 0;
    const id = med ? String(39000000 + k) : `PPR${800000 + k}`;
    return { id, source: med ? 'MED' : 'PPR', pmid: med ? id : undefined, pmcid: k % 3 === 0 ? `PMC${11000000 + k}` : undefined, doi: `10.5555/sample.${k}`, title: `Sample study ${k} of malaria in the Balkans.`, authorString: `Petrova A, Smith J${k % 2 ? ', Kim L' : ''}.`,
      authorList: { author: [{ fullName: 'Petrova A', firstName: 'Ana', lastName: 'Petrova', initials: 'A', authorId: { type: 'ORCID', value: '0000-0002-1825-0097' }, authorAffiliationDetailsList: { authorAffiliation: [{ affiliation: 'Sample Institute, Skopje, North Macedonia.' }] } }, { fullName: 'Smith J', firstName: 'John', lastName: 'Smith', initials: 'J' }].concat(k % 2 ? [{ fullName: 'Kim L', lastName: 'Kim', initials: 'L' }] : []) },
      journalInfo: med ? { issue: '3', volume: String(10 + (k % 5)), journal: { title: 'Sample Journal of Tropical Medicine', isoabbreviation: 'Sample J Trop Med', issn: '0000-0000' } } : undefined,
      pubYear: '2026', pageInfo: med ? `${k}-${k + 9}` : undefined, abstractText: `Background: sample abstract ${k}.`, language: 'eng', pubModel: 'Print-Electronic',
      pubTypeList: { pubType: med ? ['research-article', 'Journal Article'] : ['Preprint'] }, keywordList: k % 5 ? { keyword: ['Malaria', 'Sample'] } : undefined, meshHeadingList: undefined,
      grantsList: k % 6 === 0 ? { grant: [{ grantId: `WT${k}`, agency: 'Wellcome Trust', acronym: 'WT', orderIn: 0 }, { agency: 'Sample Ministry of Health', orderIn: 0 }] } : undefined,
      isOpenAccess: k % 3 ? 'N' : 'Y', inEPMC: 'Y', inPMC: k % 3 ? 'N' : 'Y', hasPDF: 'Y', license: k % 3 ? undefined : 'cc by', citedByCount: k % 7,
      firstIndexDate: day(k), firstPublicationDate: day(k), dateOfRevision: day(k) };
  };
  const handler = (req) => {
    if (req.path !== '/europepmc/webservices/rest/search') return { status: 404, json: { errMsg: 'Not found' } };
    const q = req.query.get('query') || '';
    if (req.query.get('format') !== 'json') return { status: 400, json: { errMsg: 'format=json is expected in these tests' } };
    if ((q.match(/\(/g) || []).length !== (q.match(/\)/g) || []).length) return { status: 400, json: { errMsg: 'Syntax error in query' } };
    const m = q.match(/FIRST_IDATE:\[(\d{4}-\d\d-\d\d) TO (\d{4}-\d\d-\d\d)\]/);
    const all = [];
    for (let k = 1; k <= total; k += 1) { const a = article(k); if (!m || (a.firstIndexDate >= m[1] && a.firstIndexDate <= m[2])) all.push(a); }
    const size = Math.min(Number(req.query.get('pageSize') || 25), 1000);
    const mark = req.query.get('cursorMark') || '*';
    const at = mark === '*' ? 0 : Number(Buffer.from(mark, 'base64').toString());
    const list = all.slice(at, at + size);
    const result = req.query.get('resultType') === 'idlist' ? list.map((a) => ({ id: a.id, source: a.source })) : list;
    return { json: { version: '6.9', hitCount: all.length, nextCursorMark: Buffer.from(String(Math.min(at + size, all.length))).toString('base64'), request: { queryString: q, resultType: req.query.get('resultType'), cursorMark: mark, pageSize: size }, resultList: { result: JSON.parse(JSON.stringify(result)) } } };
  };
  const advance = () => { total += 3; };
  return { handler, advance };
};

module.exports = { createEuropePmcApi, ORIGIN, DAY };
