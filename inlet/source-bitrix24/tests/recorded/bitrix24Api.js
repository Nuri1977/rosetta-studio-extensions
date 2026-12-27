'use strict';
// Recorded Bitrix24 REST answers for the tests, written by hand in the shape of
// Bitrix24's REST documentation (apidocs.bitrix24.com); NOT captured from a
// real portal. Every name in it is made up.
//
// An inbound webhook: https://<portal>/rest/<user>/<code>/<method>.json. Lists
// answer { result, next, total }, 50 a page from `start`; values are text.
// filter[>FIELD] keeps later records. tasks.task.list answers
// { result: { tasks } } in camelCase. Errors are { error, error_description };
// one 503 QUERY_LIMIT_EXCEEDED on the way.

const ORIGIN = 'https://acme.bitrix24.com';
const PREFIX = '/rest/1/abc123secret';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');

const createBitrix24Api = () => {
  let calls = 0;
  const deal = (k, t = T0 + k * H) => ({ ID: String(k), TITLE: `Deal ${k}`, TYPE_ID: 'SALE', STAGE_ID: k % 5 ? 'NEW' : 'WON', CATEGORY_ID: '0', OPPORTUNITY: `${1000 + k}.00`, CURRENCY_ID: 'EUR', COMPANY_ID: String(1 + (k % 3)), CONTACT_ID: String(1 + (k % 5)), ASSIGNED_BY_ID: '1', SOURCE_ID: 'WEB', CLOSED: k % 5 ? 'N' : 'Y', BEGINDATE: iso(T0), CLOSEDATE: iso(T0 + 30 * 24 * H), DATE_CREATE: iso(T0), DATE_MODIFY: iso(t) });
  const deals = [];
  for (let k = 1; k <= 120; k += 1) deals.push(deal(k));
  const lists = {
    'crm.deal.list': [deals, 'DATE_MODIFY'],
    'crm.lead.list': [[1, 2, 3, 4, 5, 6, 7].map((k) => ({ ID: String(k), TITLE: `Lead ${k}`, NAME: 'Ana', LAST_NAME: `L${k}`, STATUS_ID: 'NEW', SOURCE_ID: 'CALL', OPPORTUNITY: '0.00', CURRENCY_ID: 'EUR', COMPANY_TITLE: 'Lead Co', ASSIGNED_BY_ID: '1', DATE_CREATE: iso(T0), DATE_MODIFY: iso(T0 + k * H) })), 'DATE_MODIFY'],
    'crm.contact.list': [[1, 2, 3, 4, 5].map((k) => ({ ID: String(k), NAME: 'Ben', LAST_NAME: `C${k}`, POST: 'Buyer', COMPANY_ID: String(1 + (k % 3)), TYPE_ID: 'CLIENT', SOURCE_ID: 'WEB', ASSIGNED_BY_ID: '1', DATE_CREATE: iso(T0), DATE_MODIFY: iso(T0 + k * H) })), 'DATE_MODIFY'],
    'crm.company.list': [[1, 2, 3].map((k) => ({ ID: String(k), TITLE: `Company ${k}`, COMPANY_TYPE: 'CUSTOMER', INDUSTRY: 'IT', EMPLOYEES: 'EMPLOYEES_2', REVENUE: '50000.00', CURRENCY_ID: 'EUR', ASSIGNED_BY_ID: '1', DATE_CREATE: iso(T0), DATE_MODIFY: iso(T0 + k * H) })), 'DATE_MODIFY'],
    'crm.activity.list': [[1, 2, 3, 4].map((k) => ({ ID: String(k), OWNER_ID: String(k), OWNER_TYPE_ID: '2', TYPE_ID: '2', SUBJECT: `Call ${k}`, DIRECTION: '2', COMPLETED: 'Y', RESPONSIBLE_ID: '1', START_TIME: iso(T0 + k * H), END_TIME: iso(T0 + k * H + 600000), CREATED: iso(T0), LAST_UPDATED: iso(T0 + k * H) })), 'LAST_UPDATED'],
    'tasks.task.list': [[1, 2, 3, 4, 5, 6].map((k) => ({ id: String(k), title: `Task ${k}`, status: '2', priority: '1', groupId: '0', createdBy: '1', responsibleId: '2', deadline: null, closedDate: null, createdDate: iso(T0), changedDate: iso(T0 + k * H) })), 'CHANGED_DATE', 'changedDate'],
    'user.get': [[1, 2, 3].map((k) => ({ ID: String(k), ACTIVE: true, NAME: `Mia ${k}`, LAST_NAME: 'Stone', EMAIL: `mia${k}@co.example`, WORK_POSITION: 'Sales', UF_DEPARTMENT: [1], DATE_REGISTER: iso(T0 - 100 * 24 * H), LAST_LOGIN: iso(T0) }))],
  };
  const handler = (req) => {
    if (!req.path.startsWith(`${PREFIX}/`)) return { status: 401, json: { error: 'INVALID_CREDENTIALS', error_description: 'Invalid request credentials' } };
    calls += 1;
    if (calls === 3) return { status: 503, json: { error: 'QUERY_LIMIT_EXCEEDED', error_description: 'Too many requests' } };
    const method = req.path.slice(PREFIX.length + 1).replace(/\.json$/, '');
    if (method === 'user.current') return { json: { result: { ID: '1', NAME: 'Mia', LAST_NAME: 'Stone' } } };
    const l = lists[method];
    if (!l) return { status: 404, json: { error: 'ERROR_METHOD_NOT_FOUND', error_description: 'Method not found!' } };
    const [rows, field, key = field] = l;
    const after = field && req.query.get(`filter[>${field}]`);
    if (field && !after) return { status: 400, json: { error: 'NO_FILTER', error_description: 'test expects a filter' } };
    const kept = rows.filter((r) => !after || Date.parse(r[key]) > Date.parse(after)).sort((a, b) => (field ? Date.parse(a[key]) - Date.parse(b[key]) : 0));
    const start = Number(req.query.get('start') || 0);
    const page = kept.slice(start, start + 50);
    const body = { total: kept.length, time: { start: 0 } };
    if (start + 50 < kept.length) body.next = start + 50;
    body.result = method === 'tasks.task.list' ? { tasks: page } : page;
    return { json: body };
  };
  const advance = () => {
    deals[4] = deal(5, T0 + 500 * H);
    deals[5] = { ...deal(6, T0 + 501 * H), STAGE_ID: 'WON' };
    deals.push(deal(121, T0 + 502 * H));
  };
  return { handler, advance, webhook: `${ORIGIN}${PREFIX}/` };
};

module.exports = { createBitrix24Api, ORIGIN };
