'use strict';
// Recorded Phorest third-party API for the tests, written by hand in the shape
// of Phorest's API documentation (developer.phorest.com); NOT captured from a
// real business. Every name in it is made up.
//
// Basic auth with global/<username>, on
// <region gateway>/third-party-api-server/api/business/<businessId>. Lists take
// page (from 0) and size and answer { _embedded: { <name>: [...] }, page: {
// size, totalElements, totalPages, number } }; clients take updated_after,
// appointments from_date and to_date. Errors are { detail }; one 429.

const ORIGIN = 'https://api-gateway-eu.phorest.com';
const USER = 'global/rosetta';
const PASS = 'phorest_recorded_password';
const BASE = '/third-party-api-server/api/business/biz1';
const iso = (t) => new Date(t).toISOString();
const DAY = 86400000;

const createPhorestApi = () => {
  let calls = 0;
  const now = Date.now();
  const branches = [{ branchId: 'br1', name: 'City', timeZone: 'Europe/Dublin', accountId: 1, streetAddress1: '1 Main St', city: 'Dublin', country: 'IE', latitude: 53.3, longitude: -6.2 }, { branchId: 'br2', name: 'Docks', timeZone: 'Europe/Dublin', accountId: 1, city: 'Dublin', country: 'IE' }];
  const clients = [];
  const addClient = (k, at) => clients.push({ clientId: `c${k}`, firstName: `Client${k}`, lastName: 'Byrne', email: `c${k}@example.com`, mobile: `0871${k}`, gender: k % 2 ? 'FEMALE' : 'MALE', birthDate: '1990-05-01', clientSince: iso(at), creatingBranchId: 'br1', archived: false, deleted: false, banned: false, smsMarketingConsent: k % 3 === 0, emailMarketingConsent: true, clientCategoryIds: [], createdAt: iso(at), updatedAt: iso(at) });
  for (let k = 0; k < 250; k += 1) addClient(k, now - 300 * DAY + k * DAY);
  const staffs = [1, 2, 3].map((k) => ({ staffId: `s${k}`, branchId: 'br1', firstName: `Staff${k}`, lastName: 'Kelly', staffCategoryId: 'cat1', staffCategoryName: 'Stylist', email: `s${k}@salon.example`, archived: false, hideFromOnlineBookings: k === 3, startDate: '2022-01-01' }));
  const services = [1, 2].map((k) => ({ serviceId: `sv${k}`, name: k === 1 ? 'Cut' : 'Colour', categoryId: 'hair', price: 40 * k, duration: 30 * k, archived: false, onlineBookingEnabled: true }));
  const appts = [];
  const addAppt = (k, at) => appts.push({ appointmentId: `ap${k}`, branchId: 'br1', clientId: `c${k % 250}`, staffId: `s${(k % 3) + 1}`, serviceId: `sv${(k % 2) + 1}`, serviceName: k % 2 ? 'Colour' : 'Cut', appointmentDate: iso(at).slice(0, 10), startTime: '10:00:00.000', endTime: '10:30:00.000', price: k % 2 ? 80 : 40, state: 'BOOKED', activationState: 'ACTIVE', confirmed: true, bookingId: `bk${k}`, createdAt: iso(at - DAY), updatedAt: iso(at - DAY) });
  for (let k = 0; k < 180; k += 1) addAppt(k, now - 340 * DAY + k * 2 * DAY);
  const page = (key, rows, q) => {
    const size = Number(q.get('size') || 20);
    const n = Number(q.get('page') || 0);
    return { json: { _embedded: { [key]: rows.slice(n * size, (n + 1) * size) }, page: { size, totalElements: rows.length, totalPages: Math.ceil(rows.length / size), number: n } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { detail: 'Bad credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    const p = req.path.slice(BASE.length);
    const q = req.query;
    if (p === '/branch') return page('branches', branches, q);
    if (p === '/client') { const after = Date.parse(q.get('updated_after') || 0); return page('clients', clients.filter((c) => Date.parse(c.updatedAt) >= after), q); }
    if (p === '/branch/br1/staff') return page('staffs', staffs, q);
    if (p === '/branch/br1/service') return page('services', services, q);
    if (p === '/branch/br1/appointment') {
      const from = q.get('from_date'); const to = q.get('to_date');
      return page('appointments', appts.filter((a) => a.appointmentDate >= from && a.appointmentDate <= to), q);
    }
    return { status: 404, json: { detail: 'Not found' } };
  };
  return { user: 'rosetta', pass: PASS, handler, advance: () => { addClient(250, now); clients[10].email = 'new10@example.com'; clients[10].updatedAt = iso(now + 1000); addAppt(180, now + 3 * DAY); } };
};

module.exports = { createPhorestApi, ORIGIN };
