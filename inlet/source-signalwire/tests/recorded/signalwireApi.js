'use strict';
// Recorded SignalWire Compatibility API for the tests, written by hand in the
// shape of the SignalWire REST API documentation (developer.signalwire.com);
// NOT captured from a real project. Every name in it is made up.
//
// Basic auth with the Project ID and an API token on
// <space>.signalwire.com/api/laml/2010-04-01/Accounts/<project>. Lists answer
// { <list>, page, page_size, next_page_uri } newest first, PageSize at most
// 1000, next_page_uri relative to the Space. DateSent> and StartTime> take a
// day. Times are RFC 2822 in UTC. A refused login answers 401 { message }.

const ORIGIN = 'https://acme.signalwire.com';
const PROJECT = 'b3877c40-da60-4378-a3e0-cfa8b9c1e0f7';
const AUTH = `Basic ${Buffer.from(`${PROJECT}:PTsw-token`).toString('base64')}`;
const BASE = `/api/laml/2010-04-01/Accounts/${PROJECT}`;
const t = (h) => new Date(Date.UTC(2026, 3, 1) + h * 3600000).toUTCString().replace('GMT', '+0000');
const day = (s) => new Date(s).toISOString().slice(0, 10);

const createSignalwireApi = () => {
  let calls = 0;
  const msgs = []; const voice = [];
  const addMsg = (k) => msgs.unshift({ sid: `SM${k}`, from: '+15550001000', to: `+1555${String(k).padStart(7, '0')}`, direction: k % 4 ? 'outbound-api' : 'inbound', status: 'delivered', body: `Order ${k} shipped`, num_segments: '1', num_media: '0', price: '-0.00415', price_unit: 'USD', error_code: null, error_message: null, messaging_service_sid: null, date_created: t(k * 1.2), date_sent: t(k * 1.2), date_updated: t(k * 1.2 + 0.1) });
  for (let k = 0; k < 1200; k += 1) addMsg(k);
  for (let k = 0; k < 50; k += 1) voice.unshift({ sid: `CA${k}`, parent_call_sid: null, from: '+15550002000', to: '+15550003000', direction: 'inbound', status: 'completed', duration: String(30 + k), price: '-0.0085', price_unit: 'USD', answered_by: null, forwarded_from: null, caller_name: 'Jane Roe', phone_number_sid: 'PN1', start_time: t(k * 24 + 9), end_time: t(k * 24 + 9.2), date_created: t(k * 24 + 9), date_updated: t(k * 24 + 9.2) });
  const list = (key, all, field, req) => {
    const p = req.query.get(field === 'date_sent' ? 'DateSent>' : 'StartTime>');
    const rows = field && p ? all.filter((r) => day(r[field]) >= p) : all;
    const size = Math.min(Number(req.query.get('PageSize') || 50), 1000);
    const page = Number(req.query.get('Page') || 0);
    const data = rows.slice(page * size, (page + 1) * size);
    const q = new URLSearchParams(req.query); q.set('Page', String(page + 1));
    return { json: { [key]: data, page, page_size: size, next_page_uri: (page + 1) * size < rows.length ? `${req.path}?${q}` : null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { code: 20003, message: 'Authentication Error - invalid username' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    const p = req.path.replace(BASE, '');
    if (p === '.json') return { json: { sid: PROJECT, friendly_name: 'Acme Notifications', status: 'active', type: 'Full' } };
    if (p === '/Messages.json') return list('messages', msgs, 'date_sent', req);
    if (p === '/Calls.json') return list('calls', voice, 'start_time', req);
    if (p === '/IncomingPhoneNumbers.json') return list('incoming_phone_numbers', [1, 2, 3].map((k) => ({ sid: `PN${k}`, phone_number: `+1555000${k}000`, friendly_name: `Line ${k}`, capabilities: { voice: true, sms: true, mms: k === 1, fax: false }, voice_url: 'https://hooks.example.com/voice', sms_url: 'https://hooks.example.com/sms', voice_application_sid: null, sms_application_sid: 'AP1', status_callback: null, date_created: t(k), date_updated: t(k) })), null, req);
    if (p === '/Recordings.json') return list('recordings', [1, 2, 3, 4].map((k) => ({ sid: `RE${k}`, call_sid: `CA${k}`, conference_sid: null, duration: String(20 * k), channels: 1, source: 'RecordVerb', status: 'completed', price: '-0.0025', price_unit: 'USD', uri: `${BASE}/Recordings/RE${k}.json`, date_created: t(k * 24 + 9), date_updated: t(k * 24 + 9) })), null, req);
    if (p === '/Applications.json') return list('applications', [1, 2].map((k) => ({ sid: `AP${k}`, friendly_name: `App ${k}`, voice_url: 'https://hooks.example.com/voice', voice_method: 'POST', sms_url: 'https://hooks.example.com/sms', sms_method: 'POST', status_callback: null, date_created: t(k), date_updated: t(k) })), null, req);
    return { status: 404, json: { message: 'The requested resource was not found' } };
  };
  return { handler, advance: () => { for (let k = 1200; k < 1205; k += 1) addMsg(k); } };
};

module.exports = { createSignalwireApi, ORIGIN, PROJECT };
