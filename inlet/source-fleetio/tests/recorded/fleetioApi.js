'use strict';
// Recorded Fleetio API for the tests, written by hand in the shape of Fleetio's
// API reference (developer.fleetio.com); NOT captured from a real account.
// Every name in it is made up.
//
// Authorization: Token <key> plus Account-Token on
// https://secure.fleetio.com/api. Lists answer { current_cursor, next_cursor,
// per_page, estimated_remaining_count, filtered_by, sorted_by, records } and
// take start_cursor and per_page (100 at most). One 429 on the way.

const ORIGIN = 'https://secure.fleetio.com';
const KEY = 'fleetio_recorded_key';
const ACCOUNT = 'acct0042';
const DAY = 86400000;

const createFleetioApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const vehicles = [];
  const addVehicle = (k) => vehicles.push({ id: 1000 + k, account_id: 42, name: `Van ${k}`, vin: `WDB906635${String(k).padStart(8, '0')}`, license_plate: `FL-${k}`, make: 'Mercedes', model: 'Sprinter', year: 2021, color: 'White', ownership: 'Owned', vehicle_status_name: k === 2 ? 'Out of Service' : 'Active', vehicle_type_name: 'Van', group_name: 'North', fuel_type_name: 'Diesel', current_meter_value: 10000 + k, current_meter_date: '2026-12-01', primary_meter_unit: 'mi', archived_at: null, created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + DAY + k * 3600000) });
  for (let k = 1; k <= 130; k += 1) addVehicle(k);
  const contacts = [{ id: 501, account_id: 42, first_name: 'Ana', last_name: 'Lee', email: 'ana@example.com', employee: true, technician: true, vehicle_operator: false, employee_number: 'E-7', job_title: 'Mechanic', group_name: 'North', archived_at: null, created_at: iso(T0), updated_at: iso(T0 + DAY) }];
  const issues = [{ id: 701, number: 12, name: 'Brake noise', description: 'Squeal when stopping', state: 'open', priority: 'high', vehicle_id: 1002, reported_by_id: 501, assigned_contacts: [{ id: 501 }], labels: ['brakes'], reported_at: iso(T0 + 5 * DAY), resolved_at: null, due_date: '2027-01-05', created_at: iso(T0 + 5 * DAY), updated_at: iso(T0 + 6 * DAY) }];
  const fuel = [{ id: 901, vehicle_id: 1001, vendor_id: 31, date: iso(T0 + 7 * DAY), fuel_type_name: 'Diesel', us_gallons: 20.5, liters: 77.6, price_per_volume_unit: 3.99, total_amount: 81.8, meter_value: 10010, partial: false, reset: false, reference: 'R-1', created_at: iso(T0 + 7 * DAY), updated_at: iso(T0 + 7 * DAY) }];
  const service = [{ id: 1101, vehicle_id: 1002, vendor_id: 32, completed_at: iso(T0 + 8 * DAY), started_at: iso(T0 + 8 * DAY - 7200000), meter_value: 10020, reference: 'WO-3', labor_subtotal: 120, parts_subtotal: 64.5, total_amount: 184.5, is_sample: false, created_at: iso(T0 + 8 * DAY), updated_at: iso(T0 + 8 * DAY) }];
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('per_page') || 50), 100);
    const start = q.get('start_cursor') ? Number(Buffer.from(q.get('start_cursor'), 'base64').toString()) : 0;
    const slice = rows.slice(start, start + size);
    const more = start + size < rows.length;
    return { json: { current_cursor: Buffer.from(String(start)).toString('base64'), next_cursor: more ? Buffer.from(String(start + size)).toString('base64') : null, per_page: size, estimated_remaining_count: Math.max(rows.length - start - size, 0), filtered_by: [], sorted_by: [{ id: 'desc' }], records: slice } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}` || req.headers['account-token'] !== ACCOUNT) return { status: 401, json: { error: 'Invalid API key or account token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/v1/vehicles') return page(vehicles, req.query);
    if (req.path === '/api/v1/contacts') return page(contacts, req.query);
    if (req.path === '/api/v1/issues') return page(issues, req.query);
    if (req.path === '/api/v1/fuel_entries') return page(fuel, req.query);
    if (req.path === '/api/v1/service_entries') return page(service, req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, account: ACCOUNT, handler, advance: () => addVehicle(131) };
};

module.exports = { createFleetioApi, ORIGIN };
