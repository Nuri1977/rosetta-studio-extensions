'use strict';
// Recorded Samsara API for the tests, written by hand in the shape of Samsara's
// API reference (developers.samsara.com); NOT captured from a real account.
// Every name in it is made up.
//
// Bearer API token on https://api.samsara.com. Lists answer
// { data, pagination: { endCursor, hasNextPage } } and take after and limit
// (512 at most). Errors are { message, requestId }; one 429 on the way.

const ORIGIN = 'https://api.samsara.com';
const KEY = 'samsara_api_recordedtoken';
const DAY = 86400000;

const createSamsaraApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const vehicles = [];
  const addVehicle = (k) => vehicles.push({ id: String(212014918000 + k), name: `Truck ${k}`, vin: `1FUJGBDV7CLBP${String(k).padStart(4, '0')}`, serial: `GFRV-${k}`, make: 'Freightliner', model: 'Cascadia', year: '2022', licensePlate: `SK-${k}`, notes: '', vehicleRegulationMode: 'regulated', harshAccelerationSettingType: 'heavyDuty', gateway: { serial: `GFRV-${k}`, model: 'VG54NA' }, staticAssignedDriver: k === 1 ? { id: '88001', name: 'Ana Petrova' } : undefined, tags: k === 1 ? [{ id: '3914', name: 'East' }] : [], externalIds: { 'maintenanceId': `m-${k}` }, createdAtTime: iso(T0 + k * 3600000), updatedAtTime: iso(T0 + DAY + k * 3600000) });
  for (let k = 1; k <= 520; k += 1) addVehicle(k);
  const drivers = [{ id: '88001', name: 'Ana Petrova', username: 'apetrova', phone: '5555550100', licenseNumber: 'E1234567', licenseState: 'CA', driverActivationStatus: 'active', eldExempt: false, timezone: 'America/Los_Angeles', staticAssignedVehicle: { id: '212014918001', name: 'Truck 1' }, tags: [], createdAtTime: iso(T0), updatedAtTime: iso(T0 + DAY) },
    { id: '88002', name: 'Ben Ortiz', username: 'bortiz', driverActivationStatus: 'deactivated', eldExempt: true, eldExemptReason: 'Short haul', timezone: 'America/Chicago', tags: [{ id: '3914', name: 'East' }], createdAtTime: iso(T0 + DAY), updatedAtTime: iso(T0 + 2 * DAY) }];
  const addresses = [{ id: '4422', name: 'Main depot', formattedAddress: '1990 Alameda St, San Francisco, CA 94103', latitude: 37.765, longitude: -122.401, addressTypes: ['yard'], geofence: { circle: { latitude: 37.765, longitude: -122.401, radiusMeters: 25 } }, tags: [], createdAtTime: iso(T0) }];
  const tags = [{ id: '3914', name: 'East', parentTagId: '3900', parentTag: { id: '3900', name: 'Regions' }, vehicles: [{ id: '212014918001', name: 'Truck 1' }], drivers: [{ id: '88002', name: 'Ben Ortiz' }] }];
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('limit') || 512), 512);
    const start = q.get('after') ? Number(q.get('after').slice(1)) : 0;
    const slice = rows.slice(start, start + size);
    const more = start + size < rows.length;
    return { json: { data: slice, pagination: { endCursor: more ? `c${start + size}` : '', hasNextPage: more } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized', requestId: 'r1' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded', requestId: 'r2' } };
    if (req.path === '/fleet/vehicles') return page(vehicles, req.query);
    if (req.path === '/fleet/drivers') return page(drivers, req.query);
    if (req.path === '/addresses') return page(addresses, req.query);
    if (req.path === '/tags') return page(tags, req.query);
    return { status: 404, json: { message: 'Not found', requestId: 'r3' } };
  };
  return { key: KEY, handler, advance: () => addVehicle(521) };
};

module.exports = { createSamsaraApi, ORIGIN };
