'use strict';
// Recorded National Weather Service API for the tests, written by hand in the
// shape of the documented API (weather.gov/documentation/services-web-api:
// GeoJSON answers from /alerts with area and start, /stations with state,
// /stations/{id}/observations with start, and pagination.next links); NOT
// captured from the real service. The alerts and readings in it are made up.

const ORIGIN = 'https://api.weather.gov';
const UA = '(inlet-test, test@example.com)';

const createNationalWeatherServiceApi = () => {
  const alert = (id, sent, event, area = 'NY') => ({ id: `urn:oid:2.49.0.1.840.0.${id}`, type: 'Feature', geometry: null, properties: { id: `urn:oid:2.49.0.1.840.0.${id}`, areaDesc: area === 'NY' ? 'Albany; Rensselaer' : 'Shawnee', geocode: { UGC: [`${area}Z052`] }, affectedZones: [`https://api.weather.gov/zones/forecast/${area}Z052`], references: [], sent, effective: sent, onset: sent, expires: '2026-12-27T18:00:00-05:00', ends: null, status: 'Actual', messageType: 'Alert', category: 'Met', severity: 'Moderate', certainty: 'Likely', urgency: 'Expected', event, sender: 'w-nws.webmaster@noaa.gov', senderName: 'NWS Albany NY', headline: `${event} issued`, description: 'Sample text.', instruction: null, response: 'Execute', _area: area } });
  const alerts = [alert('a1', '2026-12-26T04:10:00-05:00', 'Winter Weather Advisory'), alert('a2', '2026-12-26T15:22:00-05:00', 'Wind Advisory'), alert('a3', '2026-12-27T03:45:00-05:00', 'Winter Storm Warning'), alert('k1', '2026-12-27T05:00:00-06:00', 'Frost Advisory', 'KS')];
  const obs = { KALB: [['2026-12-26T12:51:00+00:00', -2.2], ['2026-12-26T13:51:00+00:00', -1.7]], KNYC: [['2026-12-26T13:51:00+00:00', 1.1]] };
  const reading = ([t, temp]) => ({ type: 'Feature', properties: { station: 'https://api.weather.gov/stations/X', timestamp: t, textDescription: 'Cloudy', temperature: { unitCode: 'wmoUnit:degC', value: temp, qualityControl: 'V' }, dewpoint: { unitCode: 'wmoUnit:degC', value: -5 }, windDirection: { value: 270 }, windSpeed: { unitCode: 'wmoUnit:km_h-1', value: 18.4 }, windGust: { value: null }, barometricPressure: { unitCode: 'wmoUnit:Pa', value: 101320 }, seaLevelPressure: { value: 101400 }, visibility: { value: 16090 }, relativeHumidity: { value: 71.2 }, precipitationLastHour: { value: null }, heatIndex: { value: null }, windChill: { value: -6.1 } } });
  const page = (items, req, size) => {
    const at = Number(req.query.get('cursor') || 0); const next = new URLSearchParams(req.query); next.set('cursor', String(at + size));
    return { headers: { 'content-type': 'application/geo+json' }, json: { type: 'FeatureCollection', features: items.slice(at, at + size), ...(at + size < items.length ? { pagination: { next: `${ORIGIN}${req.path}?${next}` } } : {}) } };
  };
  const handler = (req) => {
    if (req.headers['user-agent'] !== UA) return { status: 403, json: { title: 'Forbidden', detail: 'A User-Agent header is required', status: 403 } };
    if (req.path === '/alerts/active/count') return { json: { total: 2, land: 2, marine: 0, regions: {}, areas: { NY: 2 }, zones: {} } };
    if (req.path === '/alerts') {
      const start = req.query.get('start'); const area = req.query.get('area');
      if (!start || Number.isNaN(Date.parse(start))) return { status: 400, json: { title: 'Bad Request', detail: 'Parameter "start" is invalid', status: 400 } };
      const hit = alerts.filter((a) => (!area || a.properties._area === area) && Date.parse(a.properties.sent) >= Date.parse(start)).sort((a, b) => Date.parse(b.properties.sent) - Date.parse(a.properties.sent));
      return page(hit, req, 2);
    }
    if (req.path === '/stations') return page([{ type: 'Feature', geometry: { type: 'Point', coordinates: [-73.80, 42.75] }, properties: { stationIdentifier: 'KALB', name: 'Albany International Airport', timeZone: 'America/New_York', elevation: { unitCode: 'wmoUnit:m', value: 85.04 }, county: 'https://api.weather.gov/zones/county/NYC001', forecast: 'https://api.weather.gov/zones/forecast/NYZ052' } }, { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.97, 40.78] }, properties: { stationIdentifier: 'KNYC', name: 'New York City, Central Park', timeZone: 'America/New_York', elevation: { value: 47.85 } } }].filter(() => req.query.get('state') === 'NY'), req, 500);
    const m = req.path.match(/^\/stations\/([A-Z0-9]+)\/observations$/);
    if (m) {
      if (!obs[m[1]]) return { status: 404, json: { title: 'Not Found', detail: `Station ${m[1]} not found`, status: 404 } };
      const start = Date.parse(req.query.get('start'));
      return page(obs[m[1]].filter(([t]) => Date.parse(t) >= start).reverse().map(reading), req, 500);
    }
    return { status: 404, json: { title: 'Not Found', detail: 'Not Found', status: 404 } };
  };
  return { handler, advance: () => { alerts.push(alert('a4', '2026-12-27T09:30:00-05:00', 'Flood Watch')); obs.KALB.push(['2026-12-26T14:51:00+00:00', -1.1]); } };
};

module.exports = { createNationalWeatherServiceApi, ORIGIN, UA };
