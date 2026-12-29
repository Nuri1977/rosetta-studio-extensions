'use strict';
// Recorded SEPTA real-time API for the tests, written by hand in the shape of
// the documented API (www3.septa.org/api: TrainView, TransitViewAll, Arrivals
// and Alerts/get_alert_data.php); NOT captured from the real service. The
// trains and vehicles in it are made up.

const ORIGIN = 'https://www3.septa.org';
const train = (trainno, line, dest, late) => ({ lat: '39.9566', lon: '-75.1820', trainno, service: 'LOCAL', dest, currentstop: '30th Street Station', nextstop: 'Suburban Station', line, consist: '702,703', heading: 85.5, late, SOURCE: 'Paoli', TRACK: '4', TRACK_CHANGE: '' });
const dep = (train_id, direction, sched, status) => ({ direction, path: direction === 'N' ? 'R5N' : 'R5S', train_id, origin: 'Suburban Station', destination: direction === 'N' ? 'Doylestown' : 'Thorndale', line: 'Paoli/Thorndale', status, service_type: 'LOCAL', next_station: null, sched_time: sched, depart_time: sched, track: '3', track_change: null, platform: '', platform_change: null });

const createSeptaApi = () => {
  const trains = [train('9551', 'Paoli/Thorndale', 'Thorndale', 3), train('1556', 'Lansdale/Doylestown', 'Doylestown', 0)];
  const vehicles = { 17: [{ lat: '39.95', lng: '-75.16', label: '3268', route_id: '17', trip: '123456', VehicleID: '3268', BlockID: '7001', Direction: 'NorthBound', destination: '20th-Johnston', heading: 0, late: 4, original_late: 4, Offset: '1', Offset_sec: '55', timestamp: 1766934000, next_stop_id: '20645', next_stop_name: 'Broad St & Walnut St', next_stop_sequence: 12, estimated_seat_availability: 'MANY_SEATS_AVAILABLE' }] };
  const handler = (req) => {
    if (req.path === '/api/TrainView/index.php') return { json: trains };
    if (req.path === '/api/TransitViewAll/index.php') return { json: { routes: [vehicles] } };
    if (req.path === '/api/Arrivals/index.php') {
      const s = req.query.get('station');
      if (s !== 'Suburban Station') return { json: { error: 'No data found for the station' } };
      return { json: { 'Suburban Station Departures: December 28, 2026, 10:00 am': [{ Northbound: [dep('1556', 'N', '2026-12-28 10:05:00.000', '2 min')] }, { Southbound: [dep('9551', 'S', '2026-12-28 10:08:00.000', 'On Time')] }] } };
    }
    if (req.path === '/api/Alerts/get_alert_data.php' && req.query.get('req1') === 'all') return { json: [{ route_id: 'bus_route_17', route_name: '17', current_message: '', advisory_message: 'Detour on 20th St.', detour_message: '', detour_reason: 'Construction', last_updated: 'Dec 28 2026 09:30:00:000AM', isSnow: 'N' }, { route_id: 'rr_route_pao', route_name: 'Paoli/Thorndale', current_message: 'Delays of up to 10 minutes.', advisory_message: '', detour_message: '', detour_reason: '', last_updated: 'Dec 28 2026 09:45:00:000AM', isSnow: 'N' }] };
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { trains.push(train('9553', 'Paoli/Thorndale', 'Malvern', 1)); vehicles[21] = [{ ...vehicles[17][0], route_id: '21', VehicleID: '8501', label: '8501' }]; } };
};

module.exports = { createSeptaApi, ORIGIN };
