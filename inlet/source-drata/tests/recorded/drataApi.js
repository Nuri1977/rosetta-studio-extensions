'use strict';
// Recorded Drata public API (v2) for the tests, written by hand in the shape
// of Drata's API reference (developers.drata.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer API key on https://public-api.drata.com/public/v2 (eu and apac hosts
// for those regions). Lists answer { data, pagination: { cursor, totalCount } }
// and take size (500 at most) and cursor; controls are listed per workspace
// and are smaller unless expand[] names what to add. Errors are
// { message }; one 429 on the way.

const ORIGIN = 'https://public-api.eu.drata.com';
const KEY = 'drata_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createDrataApi = () => {
  let calls = 0;
  const T0 = Date.now() - 2000 * HOUR;
  const users = [];
  const addUser = (k) => users.push({ id: k, email: `staff${k}@acme.example`, firstName: 'Staff', lastName: `${k}`, jobTitle: k === 1 ? 'CTO' : 'Engineer', roles: k === 1 ? ['ADMIN'] : ['EMPLOYEE'], createdAt: iso(T0 + k * HOUR), updatedAt: iso(T0 + k * HOUR) });
  for (let k = 1; k <= 510; k += 1) addUser(k);
  const personnel = [];
  const addPerson = (k) => { const u = users[k - 1]; personnel.push({ id: 1000 + k, userId: u.id, user: { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, createdAt: u.createdAt, updatedAt: u.updatedAt }, employmentStatus: k === 3 ? 'FORMER_EMPLOYEE' : 'CURRENT_EMPLOYEE', notHumanReason: null, reasonProvider: null, complianceChecks: [{ type: 'SECURITY_TRAINING', status: k % 2 ? 'PASS' : 'FAIL', exclusion: null }], customFields: [], startedAt: iso(T0), separatedAt: k === 3 ? iso(T0 + 500 * HOUR) : null, statusUpdatedAt: iso(T0), createdAt: iso(T0), updatedAt: iso(T0) }); };
  for (let k = 1; k <= 4; k += 1) addPerson(k);
  const workspaces = [{ id: 1, name: 'Acme', description: 'Main product', howItWorks: null, url: 'https://acme.example', primary: true, createdAt: iso(T0), updatedAt: iso(T0) }, { id: 2, name: 'Acme Labs', description: null, howItWorks: null, url: null, primary: false, createdAt: iso(T0), updatedAt: iso(T0) }];
  const controls = [
    { id: 11, workspace: 1, name: 'Access reviews', code: 'DCF-1', slug: 'access-reviews', description: 'Access is reviewed each quarter.', question: 'Are access reviews done?', activity: 'Review access', rationale: null, controlTemplateId: 5, frameworkTags: ['SOC_2'], topics: ['ACCESS'], flags: { hasEvidence: true, hasPolicy: true, isReady: true, hasTicket: false, hasOwner: true, isMonitored: true }, archivedAt: null, createdAt: iso(T0), updatedAt: iso(T0) },
    { id: 12, workspace: 1, name: 'Encryption at rest', code: 'DCF-2', slug: 'encryption-at-rest', description: 'Data is encrypted at rest.', question: null, activity: null, rationale: null, controlTemplateId: 6, frameworkTags: ['SOC_2', 'ISO27001'], topics: [], flags: { hasEvidence: false, hasPolicy: true, isReady: false, hasTicket: false, hasOwner: false, isMonitored: true }, archivedAt: null, createdAt: iso(T0), updatedAt: iso(T0) },
    { id: 11, workspace: 2, name: 'Access reviews', code: 'DCF-1', slug: 'access-reviews', description: 'Access is reviewed each quarter.', question: null, activity: null, rationale: null, controlTemplateId: 5, frameworkTags: [], topics: [], flags: { hasEvidence: false, hasPolicy: false, isReady: false, hasTicket: false, hasOwner: false, isMonitored: false }, archivedAt: null, createdAt: iso(T0), updatedAt: iso(T0) },
  ];
  const page = (rows, q) => {
    const size = Number(q.get('size') || 50);
    if (size > 500) return { status: 400, json: { message: 'size must not be greater than 500' } };
    const start = q.get('cursor') ? Number(Buffer.from(q.get('cursor'), 'base64url').toString()) : 0;
    const end = start + size;
    return { json: { data: rows.slice(start, end), pagination: { cursor: end < rows.length ? Buffer.from(String(end)).toString('base64url') : null, totalCount: null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/public/v2/users') return page(users, req.query);
    if (req.path === '/public/v2/personnel') return page(personnel, req.query);
    if (req.path === '/public/v2/workspaces') return page(workspaces, req.query);
    const m = req.path.match(/^\/public\/v2\/workspaces\/(\d+)\/controls$/);
    if (m) {
      const expand = req.query.getAll('expand[]');
      const rows = controls.filter((c) => c.workspace === Number(m[1])).map(({ workspace, ...c }) => Object.fromEntries(Object.entries(c).filter(([k]) => !['frameworkTags', 'topics', 'flags'].includes(k) || expand.includes(k))));
      return page(rows, req.query);
    }
    return { status: 404, json: { message: 'Cannot GET' } };
  };
  const advance = () => { addUser(511); addPerson(5); };
  return { key: KEY, handler, advance };
};

module.exports = { createDrataApi, ORIGIN };
