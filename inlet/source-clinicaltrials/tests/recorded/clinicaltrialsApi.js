'use strict';
// Recorded ClinicalTrials.gov answers for the tests, written by hand in the
// shape of the ClinicalTrials.gov API v2 documentation
// (clinicaltrials.gov/data-api/api); NOT captured from the real service.
// Every study, sponsor and site in it is made up.
//
// /studies is { studies: [{ protocolSection, hasResults }], nextPageToken }
// with nextPageToken left out on the last page; filter.advanced takes
// AREA[LastUpdatePostDate]RANGE[day,MAX]. A bad parameter is a 400 with a
// text body. /version is { apiVersion, dataTimestamp }. One 429 on the way.

const ORIGIN = 'https://clinicaltrials.gov';
const T0 = Date.UTC(2026, 0, 1);
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createClinicalTrialsApi = () => {
  let calls = 0;
  const study = (k, t) => ({ protocolSection: {
    identificationModule: { nctId: `NCT0${9000000 + k}`, briefTitle: `Sample study ${k}`, officialTitle: `A made-up study number ${k}`, organization: { fullName: 'Recorded Hospital', class: 'OTHER' } },
    statusModule: { overallStatus: k % 3 ? 'RECRUITING' : 'COMPLETED', startDateStruct: { date: '2025-03', type: 'ACTUAL' }, primaryCompletionDateStruct: { date: '2027-06-30' }, completionDateStruct: { date: '2027-12' }, studyFirstPostDateStruct: { date: '2025-02-14' }, lastUpdatePostDateStruct: { date: day(t), type: 'ACTUAL' } },
    sponsorCollaboratorsModule: { leadSponsor: { name: `Sponsor ${k % 4}`, class: 'INDUSTRY' } },
    conditionsModule: { conditions: ['Asthma'], keywords: ['inhaler'] },
    designModule: { studyType: 'INTERVENTIONAL', phases: ['PHASE2'], enrollmentInfo: { count: 40 + k, type: 'ESTIMATED' } },
    armsInterventionsModule: { interventions: [{ type: 'DRUG', name: `Drug ${k}`, description: 'Made up', otherNames: [`D-${k}`] }, { type: 'OTHER', name: 'Placebo' }] },
    contactsLocationsModule: k % 5 ? { locations: [{ facility: 'Recorded Clinic', status: 'RECRUITING', city: 'Skopje', zip: '1000', country: 'North Macedonia', geoPoint: { lat: 41.99, lon: 21.43 } }, { facility: 'Sample Center', city: 'Boston', state: 'Massachusetts', country: 'United States', geoPoint: { lat: 42.36, lon: -71.06 } }] } : {},
  }, hasResults: k % 3 === 0 });
  const studies = Array.from({ length: 45 }, (_, k) => study(k + 1, T0 - (k % 15) * 86400000));
  const pages = {};
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    if (req.path === '/api/v2/version') return { json: { apiVersion: '2.0.3', dataTimestamp: '2026-01-01T09:00:00' } };
    if (req.path !== '/api/v2/studies') return { status: 404, text: 'Not Found' };
    const m = (req.query.get('filter.advanced') || '').match(/^AREA\[LastUpdatePostDate\]RANGE\[(\d{4}-\d{2}-\d{2}),MAX\]$/);
    if (!m || req.query.get('sort') !== 'LastUpdatePostDate:asc') return { status: 400, text: 'bad filter.advanced or sort' };
    const rows = studies.filter((s) => s.protocolSection.statusModule.lastUpdatePostDateStruct.date >= m[1] && (req.query.get('query.cond') || '') === 'asthma')
      .sort((a, b) => (a.protocolSection.statusModule.lastUpdatePostDateStruct.date < b.protocolSection.statusModule.lastUpdatePostDateStruct.date ? -1 : 1));
    const size = Number(req.query.get('pageSize') || 10);
    const from = req.query.get('pageToken') ? pages[req.query.get('pageToken')] : 0;
    const token = `tok${from + size}`;
    pages[token] = from + size;
    return { json: { studies: rows.slice(from, from + size), ...(from + size < rows.length ? { nextPageToken: token } : {}) } };
  };
  const advance = () => { studies.push(study(99, T0 + 86400000)); };
  return { handler, advance };
};

module.exports = { createClinicalTrialsApi, ORIGIN };
