'use strict';
// Recorded Request Tracker REST 2.0 API for the tests, written by hand in the
// shape of RT's REST2 documentation (docs.bestpractical.com, RT 5 REST2);
// NOT captured from a real server. Every ticket and user in it is made up.
//
// Authorization: token <token>. Searches take query (TicketSQL), fields,
// orderby, order, page and per_page, and answer { count, page, pages,
// per_page, total, items }; linked records come as { type, id, _url }.
// Unset dates read 1970-01-01T00:00:00Z.

const ORIGIN = 'https://rt.example.com';
const TOKEN = '1-14-recordedrttoken';

const createRequestTrackerApi = () => {
  let calls = 0;
  const unset = '1970-01-01T00:00:00Z';
  const link = (type, id) => ({ type, id: String(id), _url: `${ORIGIN}/REST/2.0/${type}/${id}` });
  const ticket = (id, subject, status, updated, queue = 1) => ({ type: 'ticket', id, _url: `${ORIGIN}/REST/2.0/ticket/${id}`, Subject: subject, Status: status, Type: 'ticket', Queue: link('queue', queue), Owner: link('user', id === 1 ? 'alice' : 'Nobody'), Creator: link('user', 'root'), Requestor: [link('user', 'customer@example.org')], Priority: '10', InitialPriority: '0', FinalPriority: '50', TimeEstimated: '60', TimeWorked: id === 1 ? '30' : '0', TimeLeft: '0', Created: '2026-12-01T10:00:00Z', LastUpdated: updated, Started: id === 1 ? '2026-12-02T09:00:00Z' : unset, Resolved: status === 'resolved' ? updated : unset, Due: unset });
  const tickets = [ticket(1, 'Printer jams', 'open', '2026-12-18T10:00:00Z'), ticket(2, 'VPN access', 'new', '2026-12-19T10:00:00Z'), ticket(3, 'Old laptop', 'resolved', '2026-11-01T10:00:00Z'), ticket(4, 'Payroll question', 'new', '2026-12-19T12:00:00Z', 2)];
  const t = '2026-01-01T00:00:00Z';
  const item = (type, id, fields) => ({ type, id, _url: `${ORIGIN}/REST/2.0/${type}/${id}`, ...fields });
  const queues = [item('queue', 1, { Name: 'General', Description: 'Default queue', Lifecycle: 'default', CorrespondAddress: 'help@example.com', CommentAddress: '', SLADisabled: 1, Disabled: 0, Created: t, LastUpdated: t }), item('queue', 2, { Name: 'HR', Description: '', Lifecycle: 'default', CorrespondAddress: '', CommentAddress: '', SLADisabled: 1, Disabled: 0, Created: t, LastUpdated: t })];
  const users = [item('user', 12, { Name: 'alice', RealName: 'Alice Agent', EmailAddress: 'alice@example.com', Organization: 'IT', Privileged: 1, Disabled: 0, Lang: 'en', Timezone: 'Europe/Skopje', Created: t, LastUpdated: t })];
  const groups = [item('group', 3, { Name: 'Support', Description: 'Agents', Domain: 'UserDefined', Disabled: 0 })];
  const customFields = [item('customfield', 1, { Name: 'Severity', Description: '', Type: 'Select', LookupType: 'RT::Queue-RT::Ticket', MaxValues: 1, EntryHint: 'Select one value', Disabled: 0 })];
  const page = (req, all, max = 100) => {
    const per = Math.min(Number(req.query.get('per_page') || 20), max);
    const p = Number(req.query.get('page') || 1);
    const items = all.slice((p - 1) * per, p * per);
    return { json: { count: items.length, page: p, pages: Math.ceil(all.length / per), per_page: per, total: all.length, items } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/REST/2.0/rt') return { json: { Version: '5.0.7', Plugins: [] } };
    if (req.path === '/REST/2.0/tickets') {
      const q = req.query.get('query') || '';
      const m = q.match(/^\(Queue = 'General'\) AND (?:id > 0|LastUpdated >= '(\d{4}-\d\d-\d\d)')$/);
      if (!m || req.query.get('orderby') !== 'LastUpdated' || !(req.query.get('fields') || '').includes('Requestor')) return { status: 400, json: { message: `Bad search: ${q}` } };
      const list = tickets.filter((x) => x.Queue.id === '1' && (!m[1] || x.LastUpdated >= m[1])).sort((a, b) => a.LastUpdated.localeCompare(b.LastUpdated));
      return page(req, list);
    }
    const lists = { '/REST/2.0/queues/all': queues, '/REST/2.0/users': users, '/REST/2.0/groups': groups, '/REST/2.0/customfields': customFields };
    if (lists[req.path]) return page(req, lists[req.path]);
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => {
    Object.assign(tickets[1], { Status: 'resolved', LastUpdated: '2026-12-21T10:00:00Z', Resolved: '2026-12-21T10:00:00Z' });
    tickets.push(ticket(5, 'New monitor', 'new', '2026-12-21T11:00:00Z'));
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createRequestTrackerApi, ORIGIN };
