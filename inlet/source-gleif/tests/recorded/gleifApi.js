'use strict';
// Recorded GLEIF answers for the tests, written by hand in the shape of the
// GLEIF API v1 documentation (www.gleif.org/en/lei-data/gleif-api); NOT
// captured from the real service. Every entity and LEI in it is made up.
//
// Answers are JSON:API: { meta: { pagination: { currentPage, perPage, from,
// to, total, lastPage } }, links: { first, next, last }, data: [{ type, id,
// attributes }] }; links.next is gone on the last page. page[size] is at
// most 200. A bad filter is a 400 { errors: [{ status, title, detail }] }.

const ORIGIN = 'https://api.gleif.org';
const STATUS = ['ISSUED', 'ISSUED', 'LAPSED'];

const createGleifApi = () => {
  let added = 0;
  const lei = (c, i) => `5299${c}${String(i).padStart(12, '0')}SAM`.slice(0, 20);
  const records = () => {
    const out = [];
    for (const [c, n] of [['MK', 330 + added], ['AL', 45], ['RS', 60]]) for (let i = 1; i <= n; i += 1) out.push({ type: 'lei-records', id: lei(c, i), attributes: { lei: lei(c, i), entity: { legalName: { name: `Sample Company ${c} ${i} DOOEL`, language: 'mk' }, legalAddress: { language: 'mk', addressLines: [`Sample Street ${i}`], city: 'Skopje', region: `${c}-85`, country: c, postalCode: '1000' }, headquartersAddress: { addressLines: [`Sample Street ${i}`], city: 'Skopje', country: c }, registeredAt: { id: 'RA000466' }, registeredAs: String(7000000 + i), jurisdiction: c, category: 'GENERAL', legalForm: { id: 'X0SD' }, status: 'ACTIVE', creationDate: '2015-03-02T00:00:00Z' }, registration: { initialRegistrationDate: '2016-04-05T09:00:00Z', lastUpdateDate: '2024-04-05T09:00:00Z', status: STATUS[i % 3], nextRenewalDate: '2025-04-05T09:00:00Z', managingLou: '5299000J2N45DDNE4Y28', corroborationLevel: 'FULLY_CORROBORATED' }, bic: i % 7 ? null : ['SAMPMK22'] } });
    return out;
  };
  const issuers = () => Array.from({ length: 12 }, (_, i) => ({ type: 'lei-issuers', id: `ISSUER${i}`, attributes: { lei: `ISSUER0000000000000${i % 10}`.slice(0, 18) + String(i).padStart(2, '0'), name: `Sample LOU ${i}`, marketingName: `Sample LEI ${i}`, website: 'https://example.com', accreditationDate: '2017-01-01T00:00:00Z' } }));
  const forms = () => Array.from({ length: 250 }, (_, i) => ({ type: 'entity-legal-forms', id: `F${String(i).padStart(3, '0')}`, attributes: { code: `F${String(i).padStart(3, '0')}`, country: 'North Macedonia', countryCode: 'MK', jurisdiction: 'North Macedonia', names: [{ localName: 'Друштво', language: 'Macedonian', languageCode: 'mk', transliteratedName: 'Drushtvo', abbreviations: [] }], status: 'ACTV', modificationDate: '2023-09-28' } }));
  const page = (req, list) => {
    const size = Number(req.query.get('page[size]') || 10); const number = Number(req.query.get('page[number]') || 1);
    if (size > 200) return { status: 400, json: { errors: [{ status: '400', title: 'Bad Request', detail: 'page[size] must be at most 200' }] } };
    const last = Math.max(1, Math.ceil(list.length / size));
    const url = (k) => `${ORIGIN}${req.path}?${new URLSearchParams([...[...req.query].filter(([q]) => q !== 'page[number]'), ['page[number]', String(k)]])}`;
    return { json: { meta: { goldenCopy: { publishDate: '2024-06-01T08:00:00Z' }, pagination: { currentPage: number, perPage: size, from: (number - 1) * size + 1, to: Math.min(number * size, list.length), total: list.length, lastPage: last } }, links: { first: url(1), ...(number < last ? { next: url(number + 1) } : {}), last: url(last) }, data: list.slice((number - 1) * size, number * size) } };
  };
  const handler = (req) => {
    if (req.path === '/api/v1/lei-records') {
      const cs = (req.query.get('filter[entity.legalAddress.country]') || '').split(',').filter(Boolean);
      if (cs.some((c) => !/^[A-Z]{2}$/.test(c))) return { status: 400, json: { errors: [{ status: '400', title: 'Bad Request', detail: 'Invalid country code' }] } };
      const st = req.query.get('filter[registration.status]');
      return page(req, records().filter((r) => (!cs.length || cs.includes(r.attributes.entity.legalAddress.country)) && (!st || r.attributes.registration.status === st)));
    }
    if (req.path === '/api/v1/lei-issuers') return page(req, issuers());
    if (req.path === '/api/v1/entity-legal-forms') return page(req, forms());
    return { status: 404, json: { errors: [{ status: '404', title: 'Not Found' }] } };
  };
  const advance = () => { added += 5; };
  return { handler, advance };
};

module.exports = { createGleifApi, ORIGIN };
