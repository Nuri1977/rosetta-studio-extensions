'use strict';
// Recorded Uptrends API for the tests, written by hand in the shape of the
// Uptrends API v4 documentation (uptrends.com/support/kb/api); NOT captured
// from a real account. Every name in it is made up.
//
// Basic auth with an API account on api.uptrends.com/v4. /Monitor,
// /MonitorGroup and /Operator answer plain lists; /Checkpoint and
// /MonitorCheck answer { Data: [{ Id, Type, Attributes }], Links, Cursors }.
// /MonitorCheck takes Start and End (YYYY-MM-DDTHH:MM:SS), Sorting, Take (at
// most 100) and Cursor. A refused account answers 401 { Message }.

const ORIGIN = 'https://api.uptrends.com';
const AUTH = `Basic ${Buffer.from('api-user:api-pass').toString('base64')}`;
const t0 = Date.UTC(2026, 6, 1);
const at = (k) => new Date(t0 + k * 300000).toISOString().slice(0, 19);

const createUptrendsApi = () => {
  let calls = 0;
  const checks = [];
  const add = (k) => checks.push({ Id: 9000 + k, Type: 'MonitorCheck', Attributes: { MonitorGuid: k % 2 ? 'm-2' : 'm-1', Timestamp: at(k), ErrorCode: k % 50 === 0 ? 7 : 0, ErrorLevel: k % 50 === 0 ? 'Confirmed' : 'NoError', ErrorDescription: k % 50 === 0 ? 'Connection timed out' : 'OK', ErrorMessage: null, TotalTime: 300 + k, ResolveTime: 12, ConnectionTime: 40, DownloadTime: 100, TotalBytes: 2048, ResolvedIpAddress: '203.0.113.7', HttpStatusCode: k % 50 === 0 ? null : 200, ServerId: 10 + (k % 3), StagingMode: false, IsPartialCheck: false, IsConcurrentCheck: false }, Relationships: [] });
  for (let k = 0; k < 250; k += 1) add(k);
  let now = 250;
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { Message: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 4) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests' } };
    const p = req.path.replace(/^\/v4/, '');
    if (p === '/Monitor') return { json: [{ MonitorGuid: 'm-1', Name: 'Home page', MonitorType: 'Https', IsActive: true, GenerateAlert: true, CheckInterval: 5, MonitorMode: 'Production', Url: 'https://shop.example.com/', Notes: null, CreatedDate: '2026-01-10T09:00:00', SelectedCheckpoints: { Checkpoints: [1, 2] }, UsePrimaryCheckpointsOnly: true, Assertions: [] }, { MonitorGuid: 'm-2', Name: 'Checkout API', MonitorType: 'WebserviceHttps', IsActive: true, GenerateAlert: false, CheckInterval: 5, MonitorMode: 'Staging', Url: 'https://api.example.com/health', Notes: 'Ask Dana first', CreatedDate: '2026-02-01T12:30:00', SelectedCheckpoints: { Checkpoints: [2] }, UsePrimaryCheckpointsOnly: false, Assertions: [{ Check: 'ResponseCompletes' }] }] };
    if (p === '/MonitorGroup') return { json: [{ MonitorGroupGuid: 'g-all', Description: 'All monitors', IsAll: true, IsQuotaUnlimited: true }, { MonitorGroupGuid: 'g-shop', Description: 'Shop', IsAll: false, IsQuotaUnlimited: false }] };
    if (p === '/Operator') return { json: [{ OperatorGuid: 'o-1', FullName: 'Dana Vale', Email: 'dana@example.com', MobilePhone: null, IsOnDuty: true, CultureName: 'en-GB', TimeZoneId: 20, OperatorRole: 'Administrator', IsAccountAdministrator: true }] };
    if (p === '/Checkpoint') return { json: { Data: [1, 2, 3].map((i) => ({ Id: i, Type: 'Checkpoint', Attributes: { CheckpointName: ['Amsterdam', 'Dallas', 'Sydney'][i - 1], Code: ['AMS', 'DAL', 'SYD'][i - 1], Ipv4Server: [`192.0.2.${i}`], IpV6Server: [], IsPrimaryCheckpoint: i < 3, SupportsIpv6: i === 1, HasHighAvailability: true } })), Links: { Self: '/Checkpoint' } } };
    if (p === '/MonitorCheck') {
      const start = req.query.get('Start'); const end = req.query.get('End');
      if (!start || !end || /\.|Z/.test(start + end)) return { status: 400, json: { Message: 'Start and End are YYYY-MM-DDTHH:MM:SS' } };
      const take = Math.min(Number(req.query.get('Take') || 100), 100);
      const off = Number(req.query.get('Cursor') || 0);
      const all = checks.filter((c) => c.Attributes.Timestamp >= start);
      const data = all.slice(off, off + take);
      const next = off + take < all.length ? String(off + take) : null;
      return { json: { Data: data, Links: { Self: '/MonitorCheck', Next: next ? `/MonitorCheck?Cursor=${next}` : null }, Cursors: { Self: String(off), Next: next } } };
    }
    return { status: 404, json: { Message: 'Not found' } };
  };
  return { handler, advance: () => { for (let k = now; k < now + 20; k += 1) add(k); now += 20; } };
};

module.exports = { createUptrendsApi, ORIGIN };
