'use strict';
// Recorded Easy!Appointments REST API v1 for the tests, written by hand in the
// shape of Easy!Appointments' REST API documentation (docs/rest-api.md in its
// repository); NOT captured from a real installation. Every name, address and
// ID in it is made up.
//
// Bearer API token or basic auth. Lists are plain arrays, paged with page
// (from 1) and length. Times are text without a time zone.

const ORIGIN = 'https://book.example.com';
const TOKEN = 'ea-recorded';

const createEasyappointmentsApi = () => {
  let calls = 0;
  const appt = (k) => ({ id: k, book: '2026-12-01 09:00:00', start: `2026-12-${String(2 + (k % 20)).padStart(2, '0')} 10:00:00`, end: `2026-12-${String(2 + (k % 20)).padStart(2, '0')} 10:30:00`, hash: `h${k}`, location: '', color: '#7cbae8', status: k === 2 ? 'Cancelled' : 'Booked', notes: '', serviceId: 1, providerId: 2, customerId: 3, googleCalendarId: null, caldavCalendarId: null });
  const appointments = Array.from({ length: 105 }, (_, k) => appt(k + 1));
  const unavailabilities = [{ id: 500, book: '2026-11-30 12:00:00', start: '2026-12-24 00:00:00', end: '2026-12-26 23:59:00', notes: 'Holidays', location: '', providerId: 2 }];
  const customers = [{ id: 3, firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com', phone: '+1-555-0100', address: '1 Main St', city: 'Springfield', state: '', zip: '12345', notes: '', timezone: 'Europe/Berlin', language: 'english', customField1: 'VIP', customField2: '', customField3: '', customField4: '', customField5: '', ldapDn: null }];
  const services = [{ id: 1, name: 'Consultation', duration: 30, price: 45.5, currency: 'EUR', description: '', color: '#7cbae8', location: '', availabilitiesType: 'flexible', attendantsNumber: 1, isPrivate: false, serviceCategoryId: 7 }];
  const categories = [{ id: 7, name: 'General', description: 'General services' }];
  const providers = [{ id: 2, firstName: 'Chris', lastName: 'Smith', email: 'chris@example.com', mobile: '', phone: '+1-555-0101', address: '', city: '', state: '', zip: '', notes: '', timezone: 'Europe/Berlin', language: 'english', isPrivate: false, ldapDn: null, services: [1], settings: { username: 'chris', notifications: true, calendarView: 'default', googleSync: false, caldavSync: false, syncPastDays: 30, syncFutureDays: 90, workingPlan: { monday: { start: '09:00', end: '18:00', breaks: [] } }, workingPlanExceptions: {} } }];
  const paged = (list, req) => { const p = Number(req.query.get('page') || 1); const l = Number(req.query.get('length') || 20); return list.slice((p - 1) * l, p * l); };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}` && req.headers.authorization !== `Basic ${Buffer.from('admin:pw').toString('base64')}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    const map = { appointments, unavailabilities, customers, services, service_categories: categories, providers };
    const m = req.path.match(/^\/index\.php\/api\/v1\/([a-z_]+)$/);
    if (m && map[m[1]]) return { json: paged(map[m[1]], req) };
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { appointments.push(appt(106)); customers.push({ ...customers[0], id: 4, firstName: 'John', email: 'john@example.com' }); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createEasyappointmentsApi, ORIGIN };
