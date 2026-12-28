'use strict';
// Recorded NVD CVE API 2.0 for the tests, written by hand in the shape of its
// documentation (nvd.nist.gov/developers/vulnerabilities and
// /developers/vulnerabilities-history); NOT captured from the real API. Every
// CVE id, date and score in it is made up.
//
// /cves/2.0 answers { resultsPerPage, startIndex, totalResults, format,
// version, timestamp, vulnerabilities: [{ cve }] }, filtered by
// lastModStartDate/lastModEndDate (both or neither). /cvehistory/2.0 answers
// { ..., cveChanges: [{ change }] }. A refused key is HTTP 404 with no body.

const ORIGIN = 'https://services.nvd.nist.gov';

const cve = (n, mod, score) => ({ cve: {
  id: `CVE-2026-9${n}`, sourceIdentifier: 'cve@example.org', published: '2026-11-30T10:15:00.000', lastModified: mod, vulnStatus: n === 1 ? 'Analyzed' : 'Awaiting Analysis',
  descriptions: [{ lang: 'en', value: `A made-up flaw number ${n}.` }, { lang: 'es', value: 'Un fallo.' }],
  metrics: score ? { cvssMetricV31: [{ source: 'nvd@nist.gov', type: 'Primary', cvssData: { version: '3.1', vectorString: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', baseScore: score, baseSeverity: score >= 9 ? 'CRITICAL' : 'HIGH' } }] } : {},
  ...(n === 1 ? { cisaExploitAdd: '2026-12-02', cisaActionDue: '2026-12-23', cisaVulnerabilityName: 'Demo Remote Code Execution' } : {}),
  weaknesses: [{ source: 'nvd@nist.gov', type: 'Primary', description: [{ lang: 'en', value: 'CWE-79' }] }], references: [{ url: `https://example.org/advisory/${n}`, source: 'cve@example.org' }],
} });

const change = (n, created) => ({ change: { cveId: `CVE-2026-9${n}`, eventName: 'Initial Analysis', cveChangeId: `00000000-0000-0000-0000-00000000000${n}`, sourceIdentifier: 'nvd@nist.gov', created, details: [{ action: 'Added', type: 'CVSS V3.1', newValue: 'NIST AV:N/AC:L' }] } });

const createNvdApi = () => {
  let cves = [cve(1, '2026-12-05T08:00:00.000', 9.8), cve(2, '2026-12-10T09:30:00.000', 7.5), cve(3, '2026-12-20T12:00:00.000')];
  let changes = [change(1, '2026-12-05T08:00:00.000'), change(2, '2026-12-10T09:30:00.000')];
  const day = (s) => Date.parse(/Z|[+-]\d\d:\d\d$/.test(s) ? s : `${s}Z`);
  const window = (q, a, b, list, at) => {
    const from = q.get(a); const to = q.get(b);
    if (!from !== !to) return null;
    return list.filter((x) => !from || (day(at(x)) >= day(from) && day(at(x)) <= day(to)));
  };
  const handler = (req) => {
    if (req.headers.apikey === 'bad') return { status: 404, text: '' };
    const q = req.query;
    const page = (list, key) => {
      const start = Number(q.get('startIndex') || 0); const per = Number(q.get('resultsPerPage') || 2000);
      return { json: { resultsPerPage: per, startIndex: start, totalResults: list.length, format: key === 'vulnerabilities' ? 'NVD_CVE' : 'NVD_CVEHistory', version: '2.0', timestamp: '2026-12-28T00:00:00.000', [key]: list.slice(start, start + per) } };
    };
    if (req.path === '/rest/json/cves/2.0') {
      let list = window(q, 'lastModStartDate', 'lastModEndDate', cves, (c) => c.cve.lastModified);
      if (!list) return { status: 404, text: '' };
      if (q.get('keywordSearch')) list = list.filter((c) => c.cve.descriptions[0].value.includes(q.get('keywordSearch')));
      return page(list, 'vulnerabilities');
    }
    if (req.path === '/rest/json/cvehistory/2.0') {
      const list = window(q, 'changeStartDate', 'changeEndDate', changes, (c) => c.change.created);
      return list ? page(list, 'cveChanges') : { status: 404, text: '' };
    }
    return { status: 404, text: '' };
  };
  return { handler, advance: () => {
    cves = [cves[0], { cve: { ...cves[1].cve, lastModified: '2026-12-26T07:00:00.000', vulnStatus: 'Modified' } }, cves[2], cve(4, '2026-12-27T11:00:00.000', 5.3)];
    changes = [...changes, change(4, '2026-12-27T11:00:00.000')];
  } };
};

module.exports = { createNvdApi, ORIGIN };
