'use strict';
// Recorded NREL Developer Network APIs for the tests, written by hand in the
// shape of the documented APIs (developer.nrel.gov/docs: alt-fuel-stations/v1,
// utility_rates/v3 and solar/solar_resource/v1); NOT captured from the real
// service. The stations and figures in it are made up.

const ORIGIN = 'https://developer.nrel.gov';
const KEY = 'test-key';
const st = (id, name, city, updated) => ({ id, station_name: name, fuel_type_code: 'ELEC', status_code: 'E', access_code: 'public', owner_type_code: 'P', facility_type: 'PARKING_LOT', street_address: `${id} Main St`, city, state: 'CO', zip: '80401', country: 'US', latitude: 39.74, longitude: -105.17, station_phone: '303-555-0100', ev_level1_evse_num: null, ev_level2_evse_num: 4, ev_dc_fast_num: 2, ev_network: 'ChargePoint Network', ev_connector_types: ['J1772', 'J1772COMBO'], open_date: '2021-05-01', date_last_confirmed: '2026-11-30', updated_at: updated });
const m = (v) => ({ jan: v, feb: v, mar: v, apr: v, may: v, jun: v, jul: v, aug: v, sep: v, oct: v, nov: v, dec: v });

const createNrelApi = () => {
  const stations = Array.from({ length: 201 }, (_, i) => st(1000 + i, `Station ${i}`, 'Golden', '2026-12-01T10:00:00Z'));
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied.' } } };
    if (req.path === '/api/alt-fuel-stations/v1/last-updated.json') return { json: { last_updated: '2026-12-28T06:00:00Z' } };
    if (req.path === '/api/alt-fuel-stations/v1.json') {
      if (req.query.get('fuel_type') !== 'ELEC' || req.query.get('state') !== 'CO') return { json: { total_results: 0, fuel_stations: [] } };
      const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit'));
      return { json: { station_locator_url: 'https://afdc.energy.gov/stations/', total_results: stations.length, station_counts: {}, offset: off, fuel_stations: stations.slice(off, off + lim) } };
    }
    const lat = req.query.get('lat'); const lon = req.query.get('lon');
    if (lat !== '39.74' || lon !== '-105.17') return { status: 422, json: { errors: ['lat and lon must be numbers'] } };
    if (req.path === '/api/utility_rates/v3.json') return { json: { inputs: { lat, lon }, errors: [], warnings: [], version: '3.1.0', metadata: { sources: ['Ventyx Research (2012)'] }, outputs: { company_id: '15466', utility_name: 'Public Service Co of Colorado', utility_info: [], commercial: 0.0951, industrial: 0.0757, residential: 0.1173 } } };
    if (req.path === '/api/solar/solar_resource/v1.json') return { json: { version: '1.0.0', errors: [], inputs: { lat, lon }, outputs: { avg_dni: { annual: 6.06, monthly: m(5.5) }, avg_ghi: { annual: 4.81, monthly: m(4.2) }, avg_lat_tilt: { annual: 5.82, monthly: m(5.1) } } } };
    return { status: 404, json: { error: { code: 'NOT_FOUND', message: 'Not found' } } };
  };
  return { handler, advance: () => { stations.push(st(2000, 'New Station', 'Denver', '2026-12-28T09:00:00Z')); } };
};

module.exports = { createNrelApi, ORIGIN, KEY };
