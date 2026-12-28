'use strict';
// Recorded Textlocal API for the tests, written by hand in the shape of the
// Textlocal API documentation (api.txtlocal.com/docs); NOT captured from a real
// account. Every name in it is made up.
//
// The API key goes in the apikey parameter on api.txtlocal.com. Every answer
// has status success or failure; a refused key is HTTP 200 with
// { errors: [{ code, message }], status: 'failure' }. Lists take start and
// limit; the history takes min_time (unix seconds) and sort_order. Times have
// no zone.

const ORIGIN = 'https://api.txtlocal.com';
const KEY = 'NmQ0txtlocal';
const ts = (m) => new Date(Date.UTC(2026, 4, 1) + m * 60000).toISOString().replace('T', ' ').slice(0, 19);
const unix = (s) => Date.parse(`${s.replace(' ', 'T')}Z`) / 1000;

const createTextlocalApi = () => {
  let calls = 0;
  const sent = [];
  const add = (k) => sent.push({ id: `${5000 + k}`, number: `4477009${String(k).padStart(5, '0')}`, content: `Appointment ${k} confirmed`, datetime: ts(k * 20), status: 'D', sender: 'Clinic', batch_id: `${900 + Math.floor(k / 50)}` });
  for (let k = 0; k < 1300; k += 1) add(k);
  const groups = [{ id: '11', name: 'Patients', size: 1005 }, { id: '12', name: 'Staff', size: 3 }];
  const members = { 11: Array.from({ length: 1005 }, (_, k) => ({ number: `4477110${String(k).padStart(5, '0')}`, first_name: `Sam${k}`, last_name: 'Lee', custom1: '', custom2: '', custom3: '' })), 12: [1, 2, 3].map((k) => ({ number: `447722000${k}`, first_name: `Dr ${k}`, last_name: 'Shah', custom1: 'GP', custom2: '', custom3: '' })) };
  const ok = (o) => ({ json: { ...o, status: 'success' } });
  const page = (all, req) => { const s = Number(req.query.get('start') || 0); const l = Number(req.query.get('limit') || 1000); return all.slice(s, s + l); };
  const handler = (req) => {
    if (req.query.get('apikey') !== KEY) return { json: { errors: [{ code: 3, message: 'Invalid login details' }], status: 'failure' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 1, message: 'Too many requests' }], status: 'failure' } };
    if (req.path === '/get_history_api/') {
      const min = Number(req.query.get('min_time') || 0);
      const rows = sent.filter((m) => unix(m.datetime) >= min);
      return ok({ total: rows.length, start: Number(req.query.get('start') || 0), limit: 1000, messages: page(rows, req) });
    }
    if (req.path === '/get_groups/') return ok({ groups });
    if (req.path === '/get_contacts/') return ok({ contacts: page(members[req.query.get('group_id')] || [], req), num_contacts: (members[req.query.get('group_id')] || []).length });
    if (req.path === '/get_inboxes/') return ok({ inboxes: [{ id: '10', number: '447786200101', keyword: 'CLINIC', num_messages: 4, num_new: 1 }], num_inboxes: 1 });
    if (req.path === '/get_messages/') return ok({ inbox_id: '10', num_messages: 4, messages: req.query.get('inbox_id') === '10' ? page([0, 1, 2, 3].map((k) => ({ id: `r${k}`, number: '447700900111', message: k === 3 ? 'CLINIC STOP' : 'CLINIC YES', date: ts(k * 30), isNew: k === 3, status: 'U' })), req) : [] });
    if (req.path === '/get_templates/') return ok({ templates: [{ id: '1', title: 'Reminder', body: 'Your appointment is on %date%' }] });
    return { json: { errors: [{ code: 80, message: 'Invalid command' }], status: 'failure' } };
  };
  return { handler, advance: () => { for (let k = 1300; k < 1307; k += 1) add(k); } };
};

module.exports = { createTextlocalApi, ORIGIN, KEY };
