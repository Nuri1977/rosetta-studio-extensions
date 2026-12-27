'use strict';
// Recorded TOPdesk REST API for the tests, written by hand in the shape of
// TOPdesk's API documentation (developers.topdesk.com); NOT captured from a
// real environment. Every name in it is made up.
//
// HTTP Basic with an operator login name and application password on
// <environment>/tas/api. Lists answer a bare JSON array (206 when more pages
// follow) and 204 with no body when nothing is left. Incidents take pageStart,
// pageSize, sort and a FIQL query; persons, operators and branches take start
// and page_size. Times look like 2026-01-02T10:00:00.000+0000. One 429.

const ORIGIN = 'https://acme.topdesk.net';
const USER = 'warehouse';
const KEY = 'topdesk-recorded-app-password';
const HOUR = 3600000;
const tdTime = (t) => new Date(t).toISOString().replace('Z', '+0000');
const ref = (id, name) => ({ id, name });

const createTopdeskApi = () => {
  let calls = 0;
  const T0 = Date.now() - 3000 * HOUR;
  const incidents = [];
  const addIncident = (k, at) => incidents.push({ id: `inc-${k}`, number: `I 2612 ${String(k).padStart(3, '0')}`, briefDescription: `Printer ${k} jammed`, request: `The printer on floor ${k % 5} jams.`, status: k % 4 ? 'firstLine' : 'secondLine', caller: { id: `p-${(k % 200) + 1}`, dynamicName: `Person ${(k % 200) + 1}`, email: 'p@acme.example', branch: ref('b-1', 'Skopje') }, callerBranch: ref('b-1', 'Skopje'), category: ref('c-1', 'Hardware'), subcategory: ref('c-2', 'Printers'), callType: ref('t-1', 'Incident'), entryType: ref('e-1', 'Email'), impact: ref('i-1', 'Person'), urgency: ref('u-1', 'Normal'), priority: k === 2 ? ref('pr-1', 'P1') : null, processingStatus: ref('ps-1', k % 3 ? 'Logged' : 'Closed'), operator: ref('o-1', 'Helpdesk Jo'), operatorGroup: ref('og-1', 'First line'), onHold: false, completed: k % 3 === 0, closed: k % 3 === 0, callDate: tdTime(T0 + k * HOUR), targetDate: tdTime(T0 + (k + 24) * HOUR), completedDate: null, closedDate: null, creationDate: tdTime(T0 + k * HOUR), modificationDate: tdTime(at) });
  for (let k = 1; k <= 1003; k += 1) addIncident(k, T0 + k * 2 * HOUR);
  const person = (prefix, k) => ({ id: `${prefix}-${k}`, dynamicName: `${prefix === 'p' ? 'Person' : 'Operator'} ${k}`, firstName: prefix === 'p' ? 'Person' : 'Operator', surName: `${k}`, email: `${prefix}${k}@acme.example`, loginName: prefix === 'o' ? `op${k}` : undefined, networkLoginName: `acme\\${prefix}${k}`, employeeNumber: `E${k}`, jobTitle: k === 1 ? 'Manager' : 'Staff', branch: ref('b-1', 'Skopje'), department: k % 2 ? ref('d-1', 'Finance') : null, status: 'person' });
  const persons = [];
  for (let k = 1; k <= 200; k += 1) persons.push(person('p', k));
  const operators = [1, 2].map((k) => person('o', k));
  const branches = [{ id: 'b-1', name: 'Skopje', clientReferenceNumber: 'SK', branchType: 'independentBranch', phone: '+389 2 000 000', email: 'skopje@acme.example', website: null, postalAddress: { addressMemo: 'Main street 1' }, visitingAddress: null, hostBranch: null }];
  const slice = (rows, start, size) => {
    const part = rows.slice(start, start + size);
    if (!part.length) return { status: 204 };
    return { status: start + size < rows.length ? 206 : 200, json: part };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${KEY}`).toString('base64')}`) return { status: 401, json: { message: 'Authentication failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/tas/api/version') return { json: { version: '3.7.0' } };
    if (req.path === '/tas/api/incidents') {
      const size = Number(q.get('pageSize') || 10);
      if (size > 10000) return { status: 400, json: [{ message: 'pageSize must be at most 10000' }] };
      let list = incidents;
      const f = q.get('query');
      if (f) {
        const m = f.match(/^modificationDate=ge=(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)$/);
        if (!m) return { status: 400, json: [{ message: `Invalid query: ${f}` }] };
        list = incidents.filter((i) => Date.parse(i.modificationDate) >= Date.parse(m[1]));
      }
      if (q.get('sort') === 'modificationDate:asc') list = [...list].sort((a, b) => Date.parse(a.modificationDate) - Date.parse(b.modificationDate));
      return slice(list, Number(q.get('pageStart') || 0), size);
    }
    const lists = { '/tas/api/persons': persons, '/tas/api/operators': operators, '/tas/api/branches': branches };
    if (lists[req.path]) return slice(lists[req.path], Number(q.get('start') || 0), Math.min(Number(q.get('page_size') || 10), 100));
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { addIncident(1004, Date.now()); incidents[0].status = 'secondLine'; incidents[0].modificationDate = tdTime(Date.now()); };
  return { user: USER, key: KEY, handler, advance };
};

module.exports = { createTopdeskApi, ORIGIN };
