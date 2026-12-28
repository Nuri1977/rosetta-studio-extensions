'use strict';
// Recorded OpenSky Network REST API for the tests, written by hand in the
// shape of its documentation (openskynetwork.github.io/opensky-api/rest.html);
// NOT captured from the real API. Every aircraft, flight and time in it is
// made up.
//
// /api/states/all answers { time, states: [[icao24, callsign, ...]] },
// optionally inside a box (lamin, lomin, lamax, lomax). /api/flights/arrival
// and /api/flights/departure take airport, begin and end (unix seconds) and
// need a token; with no flight they answer HTTP 404. Tokens come from the
// client credentials grant at auth.opensky-network.org.

const ORIGIN = 'https://opensky-network.org';
const AUTH = 'https://auth.opensky-network.org';

const createOpenskyApi = () => {
  let time = 1798437600; // 2026-12-28 06:00 UTC
  const state = (id, cs, lat) => [id, `${cs}  `, 'North Macedonia', time - 5, time - 1, 21.6, lat, 9000.5, false, 230.1, 87.2, 0.3, null, 9100, '1234', false, 0, 3];
  const flights = {
    LWSK: { arrival: [{ icao24: 'abc001', firstSeen: 1798336000, estDepartureAirport: 'EDDF', lastSeen: 1798344000, estArrivalAirport: 'LWSK', callsign: 'DEM101  ', estDepartureAirportHorizDistance: 900, estDepartureAirportVertDistance: 30, estArrivalAirportHorizDistance: 1200, estArrivalAirportVertDistance: 20, departureAirportCandidatesCount: 1, arrivalAirportCandidatesCount: 2 }], departure: [] },
  };
  const handler = (req) => {
    const signed = req.headers.authorization === 'Bearer tok-1';
    if (req.path === '/api/states/all') {
      const lamin = Number(req.query.get('lamin') ?? -90);
      return { json: { time, states: [state('abc001', 'DEM101', 41.9), state('abc002', 'DEM202', 42.5), state('abc003', 'DEM303', 10)].filter((s) => s[6] >= lamin) } };
    }
    const m = /^\/api\/flights\/(arrival|departure)$/.exec(req.path);
    if (m) {
      if (!signed) return { status: 401, text: '' };
      const begin = Number(req.query.get('begin')); const end = Number(req.query.get('end'));
      if (end - begin > 7 * 86400) return { status: 400, text: 'The given time interval must not be larger than seven days!' };
      const list = ((flights[req.query.get('airport')] || {})[m[1]] || []).filter((f) => f.firstSeen >= begin && f.firstSeen < end);
      return list.length ? { json: list } : { status: 404, text: '' };
    }
    return { status: 404, text: '' };
  };
  const auth = (req) => (req.body && req.body.client_secret === 'secret' ? { json: { access_token: 'tok-1', expires_in: 1800, token_type: 'Bearer' } } : { status: 401, json: { error: 'unauthorized_client', error_description: 'Invalid client or Invalid client credentials' } });
  return { handler, auth, advance: () => {
    time += 600;
    flights.LWSK.departure.push({ icao24: 'abc009', firstSeen: 1798386000, estDepartureAirport: 'LWSK', lastSeen: 1798392000, estArrivalAirport: 'LOWW', callsign: 'DEM909', estDepartureAirportHorizDistance: 300, estDepartureAirportVertDistance: 10, estArrivalAirportHorizDistance: 800, estArrivalAirportVertDistance: 40, departureAirportCandidatesCount: 1, arrivalAirportCandidatesCount: 1 });
  } };
};

module.exports = { createOpenskyApi, ORIGIN, AUTH };
