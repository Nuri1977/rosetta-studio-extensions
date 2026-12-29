'use strict';
// Recorded GeoNet API for the tests, written by hand in the shape of the
// documented API (api.geonet.org.nz: quake, volcano/val, intensity and
// news/geonet, GeoJSON version 2); NOT captured from the real service. The
// quakes in it are made up.

const ORIGIN = 'https://api.geonet.org.nz';
const pt = (lon, lat) => ({ type: 'Point', coordinates: [lon, lat] });
const quake = (id, time, mag, mmi, locality) => ({ type: 'Feature', geometry: pt(176.43, -38.72), properties: { publicID: id, time, depth: 5.3, magnitude: mag, mmi, locality, quality: 'best' } });

const createGeonetApi = () => {
  const quakes = [quake('2026p981234', '2026-12-27T08:12:45.123Z', 3.1, 3, '10 km north-west of Taupo'), quake('2026p981100', '2026-12-27T05:01:02.000Z', 2.2, -1, '20 km east of Seddon')];
  const handler = (req) => {
    if (!String(req.headers.accept || '').includes('version=2')) return { status: 406, json: { message: 'Specify a version' } };
    if (req.path === '/quake') {
      const min = Number(req.query.get('MMI'));
      if (Number.isNaN(min)) return { status: 400, json: { message: 'MMI is required' } };
      return { json: { type: 'FeatureCollection', features: quakes.filter((q) => q.properties.mmi >= min) } };
    }
    if (req.path === '/volcano/val') return { json: { type: 'FeatureCollection', features: [
      { type: 'Feature', geometry: pt(175.563, -39.281), properties: { acc: 'Green', activity: 'Minor volcanic unrest.', hazards: 'Volcanic unrest hazards.', level: 1, volcanoID: 'ruapehu', volcanoTitle: 'Ruapehu' } },
      { type: 'Feature', geometry: pt(177.183, -37.521), properties: { acc: 'Yellow', activity: 'Moderate to heightened volcanic unrest.', hazards: 'Volcanic unrest hazards, potential for eruption hazards.', level: 2, volcanoID: 'whiteisland', volcanoTitle: 'Whakaari/White Island' } },
    ] } };
    if (req.path === '/intensity' && req.query.get('type') === 'reported') return { json: { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: pt(176.1, -38.7), properties: { mmi: 3, count: 12 } }], count_mmi: { 3: 12 } } };
    if (req.path === '/news/geonet') return { json: { feed: [{ title: 'Volcanic Alert Level remains at 1', published: '2026-12-20T02:00:00Z', link: 'https://www.geonet.org.nz/news/abc', mlink: 'https://www.geonet.org.nz/news/abc?m=1' }] } };
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { quakes.unshift(quake('2026p982001', '2026-12-28T01:30:00.000Z', 4.0, 4, '15 km south of Wellington')); } };
};

module.exports = { createGeonetApi, ORIGIN };
