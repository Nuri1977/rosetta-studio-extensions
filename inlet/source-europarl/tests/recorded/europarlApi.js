'use strict';
// Recorded European Parliament Open Data answers for the tests, written by
// hand in the shape of the Open Data API v2 documentation
// (data.europarl.europa.eu/en/developer-corner/opendata-api); NOT captured
// from the real service. Every name and document in it is made up.
//
// /api/v2/meps/show-current, /api/v2/meetings?year= and
// /api/v2/plenary-documents?year= answer JSON-LD with the list in data, and
// page with offset and limit. A bad year is a 400 with a message.

const ORIGIN = 'https://data.europarl.europa.eu';

const createEuroparlApi = () => {
  let meetingsPerYear = { 2025: 60, 2026: 48 };
  const page = (list, req) => {
    const off = Number(req.query.get('offset') || 0);
    const lim = Number(req.query.get('limit') || 50);
    return { json: { data: list.slice(off, off + lim), '@context': [{ data: '@graph', '@base': 'https://data.europarl.europa.eu/' }] } };
  };
  const handler = (req) => {
    if (req.query.get('format') !== 'application/ld+json') return { status: 406, json: { message: 'Unsupported format' } };
    if (req.path === '/api/v2/meps/show-current') return page(Array.from({ length: 120 }, (_, i) => ({ id: `person/${100000 + i}`, type: 'Person', identifier: String(100000 + i), label: `Member ${i}`, familyName: `Family${i}`, givenName: `Given${i}`, sortLabel: `FAMILY${i}`, 'api:country-of-representation': i % 2 ? 'FR' : 'DE', 'api:political-group': i % 3 ? 'EPP' : 'S&D' })), req);
    const year = req.query.get('year');
    if (!/^\d{4}$/.test(year || '') || Number(year) < 2000) return { status: 400, json: { message: `Invalid year: ${year}` } };
    if (req.path === '/api/v2/meetings') {
      const n = meetingsPerYear[year] || 0;
      return page(Array.from({ length: n }, (_, i) => { const d = `${year}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`; return { id: `eli/dl/event/MTG-PL-${d}-${i}`, type: 'Activity', activity_id: `MTG-PL-${d}-${i}`, had_activity_type: 'def/ep-activities/PLENARY_SITTING', activity_label: { en: `Plenary sitting ${d}`, fr: `Séance plénière ${d}` }, activity_date: d, activity_start_date: `${d}T09:00:00+01:00`, activity_end_date: `${d}T20:00:00+01:00` }; }), req);
    }
    if (req.path === '/api/v2/plenary-documents') return page(Array.from({ length: year === '2026' ? 75 : 20 }, (_, i) => ({ id: `eli/dl/doc/A-10-${year}-${String(i + 1).padStart(4, '0')}`, type: 'Work', identifier: `A-10-${year}-${String(i + 1).padStart(4, '0')}`, label: `A10-${String(i + 1).padStart(4, '0')}/${year}`, work_type: 'def/ep-document-types/REPORT_PLENARY', title_dcterms: { fr: `Rapport ${i}`, ...(i % 5 ? { en: `Report ${i}` } : {}) }, document_date: `${year}-03-0${(i % 9) + 1}` })), req);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { meetingsPerYear = { ...meetingsPerYear, 2026: 52 }; };
  return { handler, advance };
};

module.exports = { createEuroparlApi, ORIGIN };
