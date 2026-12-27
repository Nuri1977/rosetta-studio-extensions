'use strict';
// Recorded Seq HTTP API for the tests, written by hand in the shape of Seq's
// API documentation (docs.datalust.co, Server HTTP API, and the endpoint list
// at /api); NOT captured from a real server. Every event in it is made up.
//
// X-Seq-ApiKey header. Events are a plain array, newest first, paged with
// count and afterId (the oldest event of the last page); fromDateUtc and
// filter narrow them. Other lists are plain arrays.

const ORIGIN = 'https://seq.example.com';
const KEY = 'seqRecordedKey01';

const createSeqApi = () => {
  let calls = 0;
  const ev = (n, ts, level, msg) => ({ Id: `event-${String(n).padStart(4, '0')}`, Timestamp: ts, Level: level, MessageTemplateTokens: [{ Text: msg }], RenderedMessage: msg, EventType: `$${(1000 + n).toString(16)}`, Exception: level === 'Error' ? 'System.Exception: boom' : null, Properties: [{ Name: 'Application', Value: 'shop' }, { Name: 'Elapsed', Value: n * 1.5 }], Links: {} });
  const events = [ev(1, '2026-12-20T10:00:00.0000000Z', 'Information', 'Started'), ev(2, '2026-12-20T10:05:00.0000000Z', 'Error', 'Payment failed'), ev(3, '2026-12-20T10:10:00.0000000Z', 'Warning', 'Slow query')];
  const signals = [{ Id: 'signal-1', Title: 'Errors', Description: null, Filters: [{ Filter: "@Level = 'Error'" }], Columns: [], Grouping: 'Inferred', ExplicitGroupName: null, IsProtected: false, OwnerId: null }];
  const sqlqueries = [{ Id: 'sqlquery-1', Title: 'Errors per hour', Description: null, Sql: "select count(*) from stream where @Level = 'Error' group by time(1h)", IsProtected: false, OwnerId: null }];
  const dashboards = [{ Id: 'dashboard-1', Title: 'Overview', IsProtected: false, OwnerId: null, SignalExpression: null, Charts: [{ Id: 'chart-1', Title: 'Events' }] }];
  const alerts = [{ Id: 'alert-1', Title: 'Too many errors', Description: null, IsDisabled: false, IsProtected: false, OwnerId: 'user-admin', Where: "@Level = 'Error'", TimeGrouping: '1m', NotificationLevel: 'Warning' }];
  const users = [{ Id: 'user-admin', Username: 'admin', DisplayName: 'Admin', EmailAddress: null, RoleIds: ['role-administrator'], MustChangePassword: false }];
  const handler = (req) => {
    if (req.headers['x-seq-apikey'] !== KEY) return { status: 401, json: { Error: 'The API key is invalid.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/api/users/current') return { json: users[0] };
    if (req.path === '/api/events') {
      if (req.query.get('render') !== 'true') return { status: 400, json: { Error: 'render' } };
      const count = Math.min(Number(req.query.get('count') || 30), 2);
      const from = req.query.get('fromDateUtc');
      let list = events.filter((e) => !from || Date.parse(e.Timestamp) >= Date.parse(from)).sort((a, b) => b.Timestamp.localeCompare(a.Timestamp));
      const after = req.query.get('afterId');
      if (after) list = list.slice(list.findIndex((e) => e.Id === after) + 1);
      return { json: list.slice(0, count) };
    }
    const shared = { '/api/signals': signals, '/api/sqlqueries': sqlqueries, '/api/dashboards': dashboards, '/api/alerts': alerts };
    if (shared[req.path]) return req.query.get('shared') === 'true' ? { json: shared[req.path] } : { json: [] };
    if (req.path === '/api/users') return { json: users };
    return { status: 404, json: { Error: 'Not found' } };
  };
  const advance = () => { events.push(ev(4, '2026-12-21T09:00:00.0000000Z', 'Error', 'Disk full'), ev(5, '2026-12-21T09:01:00.0000000Z', 'Information', 'Recovered')); };
  return { handler, key: KEY, advance };
};

module.exports = { createSeqApi, ORIGIN };
