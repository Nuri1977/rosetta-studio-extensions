'use strict';
// Recorded Documenso API for the tests, written by hand in the shape of the
// Documenso public API v1 documentation (openapi at app.documenso.com/api/v1);
// NOT captured from a real account. Every name in it is made up.
//
// The token goes bare in the Authorization header. Lists answer
// { documents | templates, totalPages } with page and perPage; one document's
// detail carries its recipients. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://app.documenso.com';
const KEY = 'api_recordeddocumensotoken';
const DAY = 86400000;

const createDocumensoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const documents = [];
  const recipients = [];
  const addDoc = (k) => documents.push({ id: k, externalId: k === 1 ? 'crm-1' : null, userId: 7, teamId: null, title: `Agreement ${k}.pdf`, status: k % 3 === 0 ? 'COMPLETED' : k % 3 === 1 ? 'PENDING' : 'DRAFT', documentDataId: `cm${k}data`, createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + (k + 1) * DAY), completedAt: k % 3 === 0 ? iso(T0 + (k + 2) * DAY) : null });
  const addRecipient = (id, documentId, status) => recipients.push({ id, documentId, email: `signer${id}@example.com`, name: `Signer ${id}`, role: id === 2 ? 'CC' : 'SIGNER', signingOrder: id, token: `tok${id}`, signedAt: status === 'SIGNED' ? iso(T0 + 3 * DAY) : null, readStatus: 'OPENED', signingStatus: status, sendStatus: 'SENT' });
  for (let k = 1; k <= 52; k += 1) addDoc(k);
  addRecipient(1, 1, 'SIGNED'); addRecipient(2, 1, 'NOT_SIGNED'); addRecipient(3, 3, 'SIGNED');
  const templates = [1, 2].map((k) => ({ id: 100 + k, externalId: null, type: k === 1 ? 'PUBLIC' : 'PRIVATE', title: `Template ${k}`, userId: 7, teamId: null, templateDocumentDataId: `tpl${k}`, createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + k * DAY) }));
  const page = (key, rows, q) => {
    const per = Number(q.get('perPage') || 10);
    const p = Number(q.get('page') || 1);
    return { json: { [key]: rows.slice((p - 1) * per, p * per), totalPages: Math.ceil(rows.length / per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/v1/documents') return page('documents', documents, req.query);
    if (req.path === '/api/v1/templates') return page('templates', templates, req.query);
    const m = req.path.match(/^\/api\/v1\/documents\/(\d+)$/);
    const doc = m && documents.find((d) => d.id === Number(m[1]));
    if (doc) return { json: { ...doc, recipients: recipients.filter((r) => r.documentId === doc.id), fields: [] } };
    return { status: 404, json: { message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addDoc(53); addRecipient(4, 53, 'NOT_SIGNED'); } };
};

module.exports = { createDocumensoApi, ORIGIN };
