'use strict';
// Recorded CISA Known Exploited Vulnerabilities feed for the tests, written by
// hand in the shape of its published schema (cisa.gov/known-exploited-
// vulnerabilities-catalog, the JSON schema of the feed); NOT captured from the
// real feed. Every CVE, vendor and date in it is made up.
//
// One JSON file, no key: { title, catalogVersion, dateReleased, count,
// vulnerabilities: [{ cveID, vendorProject, product, vulnerabilityName,
// dateAdded, shortDescription, requiredAction, dueDate,
// knownRansomwareCampaignUse, notes, cwes }] }.

const ORIGIN = 'https://www.cisa.gov';
const PATH = '/sites/default/files/feeds/known_exploited_vulnerabilities.json';

const vuln = (n, added, ransom) => ({ cveID: `CVE-2026-8${n}`, vendorProject: 'Demo Corp', product: `Widget ${n}`, vulnerabilityName: `Demo Widget ${n} Flaw`, dateAdded: added, shortDescription: `A made-up flaw in Widget ${n}.`, requiredAction: 'Apply mitigations per vendor instructions.', dueDate: '2027-01-15', knownRansomwareCampaignUse: ransom ? 'Known' : 'Unknown', notes: `https://example.org/${n} ; https://nvd.nist.gov/vuln/detail/CVE-2026-8${n}`, cwes: ['CWE-787'] });

const createCisaKevApi = () => {
  let list = [vuln(1, '2026-11-20', true), vuln(2, '2026-12-03'), vuln(3, '2026-12-15')];
  let version = '2026.12.15';
  const handler = (req) => {
    if (req.path !== PATH) return { status: 404, text: '<html>Page not found</html>' };
    return { json: { title: 'CISA Catalog of Known Exploited Vulnerabilities', catalogVersion: version, dateReleased: `${version.replace(/\./g, '-')}T17:00:00.0000Z`, count: list.length, vulnerabilities: list } };
  };
  return { handler, advance: () => { version = '2026.12.27'; list = [...list, vuln(4, '2026-12-27', true)]; } };
};

module.exports = { createCisaKevApi, ORIGIN, PATH };
