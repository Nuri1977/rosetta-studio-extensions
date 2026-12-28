'use strict';
// Recorded USGS earthquake answers for the tests, written by hand in the
// shape of the USGS earthquake catalog (FDSN event web service) and GeoJSON
// summary feed documentation (earthquake.usgs.gov/fdsnws/event/1,
// earthquake.usgs.gov/earthquakes/feed); NOT captured from the real service.
// Every earthquake in it is made up.
//
// Answers are GeoJSON { type, metadata: { generated, count, status },
// features: [{ id, properties, geometry: { coordinates: [lon, lat, depth] } }] }
// with times in milliseconds; /version is plain text. A bad parameter is a
// 400 with a text body. One 429 on the way.

const ORIGIN = 'https://earthquake.usgs.gov';
const HOUR = 3600000;

const createUsgsApi = (today) => {
  let calls = 0;
  const quake = (k, t, mag) => ({ type: 'Feature', id: `us7000${String(k).padStart(4, '0')}`, properties: { mag, place: `${k} km NE of Sampletown`, time: t, updated: t + HOUR, tz: null, url: `https://earthquake.usgs.gov/earthquakes/eventpage/us7000${k}`, felt: k % 4 ? null : 12, cdi: k % 4 ? null : 3.4, mmi: null, alert: mag >= 6 ? 'yellow' : null, status: 'reviewed', tsunami: mag >= 6 ? 1 : 0, sig: Math.round(mag * 100), net: 'us', code: `7000${k}`, ids: `,us7000${k},`, sources: ',us,', types: ',origin,phase-data,', nst: 40, dmin: 1.2, rms: 0.7, gap: 30, magType: 'mb', type: 'earthquake', title: `M ${mag} - ${k} km NE of Sampletown` }, geometry: { type: 'Point', coordinates: [Math.round(2140 + k) / 100, 41.9, 10 + k] } });
  const quakes = [];
  for (let d = 1; d <= 6; d += 1) for (let h = 0; h < 4; h += 1) quakes.push(quake(d * 10 + h, today - d * 86400000 + h * 5 * HOUR, Math.round((2.5 + h * 1.2) * 10) / 10));
  quakes.push(quake(99, today - 2 * 86400000 + HOUR, 1.2));
  const geo = (features) => ({ json: { type: 'FeatureCollection', metadata: { generated: today, url: 'x', title: 'USGS Earthquakes', status: 200, api: '1.14.1', count: features.length }, features } });
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    if (req.path === '/fdsnws/event/1/version') return { text: '1.14.1' };
    if (req.path === '/fdsnws/event/1/query') {
      if (req.query.get('format') !== 'geojson' || req.query.get('orderby') !== 'time-asc') return { status: 400, text: 'Bad Request: format and orderby' };
      const from = Date.parse(req.query.get('starttime')); const to = Date.parse(req.query.get('endtime')); const min = Number(req.query.get('minmagnitude') || -1);
      const lat = Number(req.query.get('minlatitude') ?? -90);
      return geo(quakes.filter((q) => q.properties.time >= from && q.properties.time < to && q.properties.mag >= min && q.geometry.coordinates[1] >= lat).sort((a, b) => a.properties.time - b.properties.time));
    }
    if (req.path === '/earthquakes/feed/v1.0/summary/significant_month.geojson') return geo(quakes.filter((q) => q.properties.sig >= 500));
    if (req.path === '/earthquakes/feed/v1.0/summary/4.5_week.geojson') return geo(quakes.filter((q) => q.properties.mag >= 4.5));
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => { quakes.push(quake(98, today - 86400000 + 22 * HOUR, 4.1)); quakes[0].properties.mag = 2.7; };
  return { handler, advance };
};

module.exports = { createUsgsApi, ORIGIN };
