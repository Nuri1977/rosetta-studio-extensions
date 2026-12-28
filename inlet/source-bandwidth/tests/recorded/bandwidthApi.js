'use strict';
// Recorded Bandwidth answers for the tests, written by hand in the shape of
// Bandwidth's API documentation (dev.bandwidth.com, Messaging and Voice API
// references); NOT captured from a real account. Every name and number in it
// is made up.
//
// Basic auth with an API user. Messaging lists { totalCount, pageInfo:
// { nextPageToken }, messages } for a fromDateTime/toDateTime window; Voice
// lists plain arrays and pages calls and conferences with a Link header.
// Errors are { type, description }; one 429 on the way. Times are near the
// test run, as Bandwidth only keeps recent message records.

const MESSAGING = 'https://messaging.bandwidth.com';
const VOICE = 'https://voice.bandwidth.com';
const ACCOUNT = '9900001';
const USER = 'inlet-api';
const PASS = 'recorded-pass';
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createBandwidthApi = () => {
  const T0 = Math.floor((Date.now() - 2 * 24 * H) / H) * H;
  let calls = 0;
  const messages = [];
  for (let k = 1; k <= 1450; k += 1) messages.push({ messageId: `msg${k}abc`, accountId: ACCOUNT, sourceTn: '+19195550100', destinationTn: `+1919555${String(1000 + (k % 900))}`, messageStatus: k % 20 ? 'DELIVERED' : 'FAILED', messageDirection: k % 3 ? 'OUTBOUND' : 'INBOUND', messageType: k % 10 ? 'sms' : 'mms', segmentCount: 1, errorCode: k % 20 ? 0 : 4720, receiveTime: iso(T0 - k * 180000), carrierName: 'Example Wireless', messageSize: 120, messageLength: 120, attachmentCount: k % 10 ? 0 : 1, recipientCount: 1, campaignClass: 'T', campaignId: 'CABC123' });
  const callRows = [];
  for (let k = 1; k <= 1100; k += 1) callRows.push({ applicationId: 'app-1', accountId: ACCOUNT, callId: `c-${k}`, to: '+19195550100', from: `+1919555${String(2000 + k % 500)}`, direction: k % 2 ? 'inbound' : 'outbound', callType: 'phone', startTime: iso(T0 - k * 900000), answerTime: iso(T0 - k * 900000 + 5000), endTime: iso(T0 - k * 900000 + 65000), duration: 'PT1M5S', disconnectCause: 'hangup', errorMessage: null, errorId: null, lastUpdate: iso(T0 - k * 900000 + 65000), stirShaken: { verstat: 'TN-Validation-Passed' } });
  const recordings = [];
  for (let k = 1; k <= 18; k += 1) recordings.push({ applicationId: 'app-1', accountId: ACCOUNT, callId: `c-${k}`, parentCallId: null, recordingId: `r-${k}`, to: '+19195550100', from: '+19195552000', transferCallerId: null, transferTo: null, duration: 'PT58S', direction: 'inbound', channels: 1, startTime: iso(T0 - k * 900000 + 6000), endTime: iso(T0 - k * 900000 + 64000), fileFormat: 'wav', status: 'complete', mediaUrl: `${VOICE}/api/v2/accounts/${ACCOUNT}/calls/c-${k}/recordings/r-${k}/media` });
  const conferences = [];
  for (let k = 1; k <= 7; k += 1) conferences.push({ id: `conf-${k}`, name: `standup-${k}`, createdTime: iso(T0 - k * 24 * H), completedTime: iso(T0 - k * 24 * H + H), conferenceEventUrl: 'https://hooks.example/conf', conferenceEventMethod: 'POST', tag: null });
  const linked = (rows, req, size) => {
    const n = Math.min(Number(req.query.get('pageSize') || 1000), size);
    const at = Number(req.query.get('pageToken') || 0);
    const q = new URLSearchParams(req.query); q.set('pageToken', String(at + n));
    return { headers: at + n < rows.length ? { link: `<${VOICE}${req.path}?${q}>; rel="next"` } : {}, json: rows.slice(at, at + n) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { type: 'unauthorized', description: 'Authentication Failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'too-many-requests', description: 'Too many requests' } };
    if (req.path === `/api/v2/users/${ACCOUNT}/messages`) {
      const from = Date.parse(req.query.get('fromDateTime')); const to = Date.parse(req.query.get('toDateTime'));
      if (!(to > from) || to - from > 14 * 24 * H) return { status: 400, json: { type: 'bad-request', description: 'The date range must be under 14 days' } };
      const rows = messages.filter((m) => Date.parse(m.receiveTime) >= from && Date.parse(m.receiveTime) < to).sort((a, b) => a.receiveTime.localeCompare(b.receiveTime));
      const at = Number(req.query.get('pageToken') || 0); const n = Math.min(Number(req.query.get('limit') || 100), 1000);
      return { json: { totalCount: rows.length, pageInfo: { prevPage: null, nextPage: null, prevPageToken: null, nextPageToken: at + n < rows.length ? String(at + n) : null }, messages: rows.slice(at, at + n) } };
    }
    if (req.path === `/api/v2/accounts/${ACCOUNT}/calls`) {
      const min = Date.parse(req.query.get('minStartTime') || 0);
      return linked(callRows.filter((c) => Date.parse(c.startTime) >= min), req, 1000);
    }
    if (req.path === `/api/v2/accounts/${ACCOUNT}/recordings`) return { json: recordings.filter((r) => Date.parse(r.startTime) >= Date.parse(req.query.get('minStartTime') || 0)) };
    if (req.path === `/api/v2/accounts/${ACCOUNT}/conferences`) return linked(conferences, req, 1000);
    return { status: 404, json: { type: 'not-found', description: 'Not found' } };
  };
  const advance = () => {
    messages.push({ ...messages[0], messageId: 'msg-new', receiveTime: iso(T0 + H) });
    callRows.push({ ...callRows[0], callId: 'c-new', startTime: iso(T0 + H), lastUpdate: iso(T0 + H) });
  };
  return { user: USER, pass: PASS, account: ACCOUNT, handler, advance };
};

module.exports = { createBandwidthApi, MESSAGING, VOICE };
