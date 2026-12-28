'use strict';
// Recorded Federal Register answers for the tests, written by hand in the
// shape of the Federal Register API documentation
// (federalregister.gov/developers/documentation/api/v1); NOT captured from the
// real service. Every document in it is made up.
//
// documents.json is { count, total_pages, next_page_url, results } with
// next_page_url an absolute link that keeps the query, left out on the last
// page; agencies.json is a plain list; public inspection is { count, results }.
// A bad parameter is a 400 { status, message, errors }. One 429 on the way.

const ORIGIN = 'https://www.federalregister.gov';
const DAY = 86400000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createFederalRegisterApi = (today) => {
  let calls = 0;
  const agency = (slug) => ({ raw_name: slug.toUpperCase(), name: slug === 'environmental-protection-agency' ? 'Environmental Protection Agency' : 'Sample Agency', id: slug.length, url: `https://www.federalregister.gov/agencies/${slug}`, json_url: 'x', parent_id: null, slug });
  const doc = (k, t, type) => ({ document_number: `2026-${String(k).padStart(5, '0')}`, title: `Made-up document ${k}`, type, subtype: null, abstract: 'Sample abstract.', action: 'Final rule.', publication_date: day(t), effective_on: day(t + 30 * DAY), signing_date: day(t - 3 * DAY), comments_close_on: null, citation: `91 FR ${k}`, start_page: k, end_page: k + 2, page_length: 3, docket_ids: [`EPA-HQ-OAR-${k}`], regulation_id_numbers: [], significant: k % 4 === 0, topics: ['Air pollution control'], agencies: [agency('environmental-protection-agency')], html_url: `https://www.federalregister.gov/d/2026-${k}`, pdf_url: `https://www.govinfo.gov/2026-${k}.pdf` });
  const docs = [];
  for (let k = 1; k <= 2600; k += 1) docs.push(doc(k, today - (40 - (k % 38)) * DAY, k % 3 ? 'Rule' : 'Proposed Rule'));
  const typeOf = { RULE: 'Rule', PRORULE: 'Proposed Rule', NOTICE: 'Notice', PRESDOCU: 'Presidential Document' };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too many requests' } };
    if (req.path === '/api/v1/documents.json') {
      const gte = req.query.get('conditions[publication_date][gte]') || '0000'; const lte = req.query.get('conditions[publication_date][lte]') || '9999';
      const agencies = req.query.getAll('conditions[agencies][]'); const types = req.query.getAll('conditions[type][]').map((t) => typeOf[t]);
      const rows = docs.filter((d) => d.publication_date >= gte && d.publication_date <= lte && (!agencies.length || d.agencies.some((a) => agencies.includes(a.slug))) && (!types.length || types.includes(d.type)))
        .sort((a, b) => (a.publication_date < b.publication_date ? -1 : a.publication_date > b.publication_date ? 1 : a.document_number < b.document_number ? -1 : 1));
      const per = Math.min(Number(req.query.get('per_page') || 20), 1000); const p = Number(req.query.get('page') || 1);
      const fields = req.query.getAll('fields[]');
      const pick = (d) => (fields.length ? Object.fromEntries(fields.map((f) => [f, d[f]])) : { title: d.title, type: d.type, abstract: d.abstract, document_number: d.document_number, html_url: d.html_url, pdf_url: d.pdf_url, publication_date: d.publication_date, agencies: d.agencies });
      let next;
      if (p * per < rows.length) { const u = new URL(`${ORIGIN}${req.path}`); req.query.forEach((v, k) => u.searchParams.append(k, v)); u.searchParams.set('page', String(p + 1)); next = u.toString(); }
      return { json: { count: rows.length, description: 'Documents', total_pages: Math.ceil(rows.length / per), ...(next ? { next_page_url: next } : {}), results: rows.slice((p - 1) * per, p * per).map(pick) } };
    }
    if (req.path === '/api/v1/agencies.json') return { json: Array.from({ length: 6 }, (_, k) => ({ id: k + 1, name: `Agency ${k + 1}`, short_name: `A${k + 1}`, slug: `agency-${k + 1}`, parent_id: k ? 1 : null, url: 'x', description: null, child_slugs: [], recent_articles_url: 'x', logo: null, json_url: 'x' })) };
    if (req.path === '/api/v1/public-inspection-documents/current.json') return { json: { count: 4, results: Array.from({ length: 4 }, (_, k) => ({ document_number: `2026-9${k}`, type: 'Notice', title: `Filed notice ${k}`, subtype: null, filing_type: k ? 'regular' : 'special', filed_at: `${day(today)}T08:45:00.000-05:00`, publication_date: day(today + DAY), num_pages: 2, docket_numbers: [], html_url: 'x', pdf_url: 'x', agencies: [agency('agency-1')] })) } };
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  const advance = () => { docs.push(doc(5000, today - DAY, 'Rule')); };
  return { handler, advance };
};

module.exports = { createFederalRegisterApi, ORIGIN };
