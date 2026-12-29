'use strict';
// Recorded Environment Agency flood monitoring API for the tests, written by
// hand in the shape of the documented API
// (environment.data.gov.uk/flood-monitoring/doc/reference: /id/floods,
// /id/floodAreas, /id/stations, /id/measures with _limit and _offset,
// /data/readings?latest and /id/stations/{ref}/readings?since=&_sorted);
// NOT captured from the real service. The stations and levels are made up.

const ORIGIN = 'https://environment.data.gov.uk';
const B = 'http://environment.data.gov.uk/flood-monitoring';
const list = (items) => ({ json: { '@context': `${B}/meta/context.jsonld`, meta: { publisher: 'Environment Agency', licence: 'http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/', version: '0.9', hasFormat: [] }, items } });
const page = (req, all) => { const lim = Number(req.query.get('_limit') || 500); const off = Number(req.query.get('_offset') || 0); return list(all.slice(off, off + lim)); };

const createUkFloodMonitoringApi = () => {
  const areas = Array.from({ length: 520 }, (_, i) => ({ '@id': `${B}/id/floodAreas/A${i}`, county: 'Somerset', description: `Area ${i}`, eaAreaName: 'Wessex', floodWatchArea: `${B}/id/floodAreas/W${i % 7}`, fwdCode: `A${i}`, label: `Area ${i}`, lat: 51 + i / 1000, long: -2.9, notation: `A${i}`, polygon: `${B}/id/floodAreas/A${i}/polygon`, quickDialNumber: '123456', riverOrSea: 'River Parrett' }));
  const stations = [{ '@id': `${B}/id/stations/1491TH`, RLOIid: '7041', catchmentName: 'Thames', dateOpened: '1994-01-01', easting: 528000, label: 'Kingston', lat: 51.41, long: -0.31, northing: 169000, notation: '1491TH', riverName: 'River Thames', stageScale: `${B}/id/stations/1491TH/stageScale`, stationReference: '1491TH', status: 'http://environment.data.gov.uk/flood-monitoring/def/core/statusActive', town: 'Kingston upon Thames', wiskiID: '1491TH', measures: [] }];
  const measures = [{ '@id': `${B}/id/measures/1491TH-level-stage-i-15_min-mASD`, datumType: `${B}/meta/datums/mASD`, label: 'Kingston - level-stage-i-15_min-mASD', notation: '1491TH-level-stage-i-15_min-mASD', parameter: 'level', parameterName: 'Water Level', period: 900, qualifier: 'Stage', station: `${B}/id/stations/1491TH`, stationReference: '1491TH', unit: 'http://qudt.org/1.1/vocab/unit#Meter', unitName: 'mASD', valueType: 'instantaneous' }];
  const m = measures[0]['@id'];
  const readings = { '1491TH': [['2026-12-27T10:00:00Z', 1.21], ['2026-12-27T10:15:00Z', 1.23], ['2026-12-27T10:30:00Z', 1.25]] };
  const handler = (req) => {
    const p = req.path.replace(/^\/flood-monitoring/, '');
    if (p === '/id/floods') return list([{ '@id': `${B}/id/floods/A1`, description: 'River Parrett at Langport', eaAreaName: 'Wessex', eaRegionName: 'South West', floodArea: { '@id': `${B}/id/floodAreas/A1`, county: 'Somerset', notation: 'A1', polygon: `${B}/id/floodAreas/A1/polygon`, riverOrSea: 'River Parrett' }, floodAreaID: 'A1', isTidal: false, message: 'River levels are rising.', severity: 'Flood alert', severityLevel: 3, timeMessageChanged: '2026-12-27T09:12:00', timeRaised: '2026-12-27T09:12:00', timeSeverityChanged: '2026-12-26T18:00:00' }]);
    if (p === '/id/floodAreas') return page(req, areas);
    if (p === '/id/stations') return page(req, stations);
    if (p === '/id/measures') return page(req, measures);
    if (p === '/data/readings') return req.query.has('latest') ? list([{ '@id': `${B}/data/readings/x`, dateTime: '2026-12-27T10:30:00Z', measure: m, value: 1.25 }]) : { status: 400, json: { error: 'A limit or a date is needed' } };
    const r = p.match(/^\/id\/stations\/([^/]+)\/readings$/);
    if (r) {
      if (!readings[r[1]]) return { status: 404, json: { error: 'No such station' } };
      const since = req.query.get('since') || ''; const all = readings[r[1]].filter(([t]) => t >= since.replace('.000Z', 'Z')).map(([t, v]) => ({ '@id': `${B}/data/readings/${t}`, dateTime: t, measure: m, value: v }));
      return page(req, all);
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { readings['1491TH'].push(['2026-12-27T10:45:00Z', 1.27]); } };
};

module.exports = { createUkFloodMonitoringApi, ORIGIN };
