'use strict';
// Recorded USGS Water Data OGC API for the tests, written by hand in the shape
// of the documented API (api.waterdata.usgs.gov/ogcapi/v0: collections
// monitoring-locations, latest-continuous, continuous and daily, GeoJSON items
// with a rel "next" link); NOT captured from the real service. The readings in
// it are made up.

const ORIGIN = 'https://api.waterdata.usgs.gov';
const B = '/ogcapi/v0/collections';
const val = (id, ts, code, time, value) => ({ type: 'Feature', id, geometry: null, properties: { id, time_series_id: ts, monitoring_location_id: 'USGS-01646500', parameter_code: code, statistic_id: '00011', time, value: String(value), unit_of_measure: code === '00060' ? 'ft^3/s' : 'ft', approval_status: 'Provisional', qualifier: null, last_modified: '2026-12-28T06:00:00+00:00' } });

const createUsgsWaterApi = () => {
  const cont = [val('c1', 'ts60', '00060', '2026-12-27T00:00:00+00:00', 10200), val('c2', 'ts65', '00065', '2026-12-27T00:00:00+00:00', 4.12), val('c3', 'ts60', '00060', '2026-12-27T00:15:00+00:00', 10300)];
  const daily = [{ ...val('d1', 'tsd', '00060', '2026-12-26', 10150), properties: { ...val('d1', 'tsd', '00060', '2026-12-26', 10150).properties, statistic_id: '00003' } }];
  const handler = (req) => {
    const q = req.query;
    if (q.get('f') !== 'json') return { status: 400, json: { code: 'InvalidParameterValue', description: 'f must be json' } };
    if (req.path === `${B}/monitoring-locations/items/USGS-01646500`) return { json: { type: 'Feature', id: 'USGS-01646500', geometry: { type: 'Point', coordinates: [-77.12763, 38.94977] }, properties: { agency_code: 'USGS', monitoring_location_number: '01646500', monitoring_location_name: 'POTOMAC RIVER NEAR WASH, DC LITTLE FALLS PUMP STA', site_type: 'Stream', state_name: 'Maryland', county_name: 'Montgomery County', hydrologic_unit_code: '020700100103', altitude: 37.2, vertical_datum: 'NGVD29', drainage_area: 11560 } } };
    if (req.path.startsWith(`${B}/monitoring-locations/items/`)) return { status: 404, json: { code: 'NotFound', description: 'identifier not found' } };
    if (q.get('monitoring_location_id') !== 'USGS-01646500' || q.get('parameter_code') !== '00060,00065') return { json: { type: 'FeatureCollection', features: [], numberReturned: 0, links: [] } };
    if (req.path === `${B}/latest-continuous/items`) return { json: { type: 'FeatureCollection', features: [cont[cont.length - 1], cont[1]], numberReturned: 2, links: [{ rel: 'self', href: `${ORIGIN}${req.path}` }] } };
    const t = (q.get('time') || '').split('/')[0];
    if (!t || !(q.get('time') || '').endsWith('/..')) return { status: 400, json: { description: 'time is an interval' } };
    if (req.path === `${B}/daily/items`) return { json: { type: 'FeatureCollection', features: daily.filter((f) => f.properties.time >= t.slice(0, 10)), numberReturned: 1, links: [] } };
    if (req.path === `${B}/continuous/items`) {
      const rows = cont.filter((f) => Date.parse(f.properties.time) >= Date.parse(t));
      const off = Number(q.get('offset') || 0); const size = 2;
      const pageRows = rows.slice(off, off + size);
      const links = [{ rel: 'self', href: `${ORIGIN}${req.path}` }];
      if (off + size < rows.length) { const n = new URLSearchParams(q); n.set('offset', String(off + size)); links.push({ rel: 'next', type: 'application/geo+json', href: `${ORIGIN}${req.path}?${n}` }); }
      return { json: { type: 'FeatureCollection', features: pageRows, numberReturned: pageRows.length, links } };
    }
    return { status: 404, json: { description: 'Not found' } };
  };
  return { handler, advance: () => { cont.push(val('c4', 'ts60', '00060', '2026-12-27T00:30:00+00:00', 10400)); daily.push({ ...daily[0], id: 'd2', properties: { ...daily[0].properties, id: 'd2', time: '2026-12-27', value: '10250' } }); } };
};

module.exports = { createUsgsWaterApi, ORIGIN };
