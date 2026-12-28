'use strict';
// Recorded MET Norway Frost API for the tests, written by hand in the shape of
// the documented API (frost.met.no, the sources, elements and observations v0
// endpoints with their jsonld answers, and the 404 "No data found" answer);
// NOT captured from the real API. The stations and values in it are made up.

const ORIGIN = 'https://frost.met.no';
const AUTH = `Basic ${Buffer.from('demo-client-id:').toString('base64')}`;
const wrap = (data) => ({ json: { '@context': 'https://frost.met.no/schema', '@type': 'ObservationResponse', apiVersion: 'v0', license: 'https://creativecommons.org/licenses/by/3.0/no/', createdAt: '2026-12-27T12:00:00Z', currentItemCount: data.length, data } });
const obs = (src, time, v, wind) => ({ sourceId: `${src}:0`, referenceTime: time, observations: [{ elementId: 'air_temperature', value: v, unit: 'degC', level: { levelType: 'height_above_ground', unit: 'm', value: 2 }, timeOffset: 'PT0H', timeResolution: 'PT1H', timeSeriesId: 0, performanceCategory: 'C', exposureCategory: '2', qualityCode: 0 }].concat(wind ? [{ elementId: 'wind_speed', value: wind, unit: 'm/s', timeOffset: 'PT0H', timeResolution: 'PT1H', timeSeriesId: 0, performanceCategory: 'C', exposureCategory: '2', qualityCode: 0 }] : []) });

const createFrostApi = () => {
  const data = { SN18700: [obs('SN18700', '2026-12-20T06:00:00.000Z', -4.1, 2.5), obs('SN18700', '2026-12-20T07:00:00.000Z', -3.8)], SN50540: [] };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { '@type': 'ErrorResponse', error: { code: 401, message: 'Unauthorized', reason: 'Invalid authentication credentials', help: '' } } };
    if (req.path === '/elements/v0.jsonld') return wrap([{ id: 'air_temperature', name: 'Air temperature', description: 'Air temperature, default 2 m above ground', unit: 'degC', codeTable: null, status: 'CF-name', category: 'Air temperature', legacyMetNoConvention: { elemCodes: ['TA'] }, cfConvention: { standardName: 'air_temperature', unit: 'K' } }].concat(req.query.get('ids') ? [] : [{ id: 'wind_speed', name: 'Wind speed', description: 'Mean wind speed', unit: 'm/s', status: 'CF-name', category: 'Wind' }]));
    if (req.path === '/sources/v0.jsonld') return wrap([{ '@type': 'SensorSystem', id: 'SN18700', name: 'OSLO - BLINDERN', shortName: 'Blindern', country: 'Norge', countryCode: 'NO', wmoId: 1492, geometry: { '@type': 'Point', coordinates: [10.72, 59.9423], nearest: false }, masl: 94, validFrom: '1931-01-01T00:00:00.000Z', county: 'OSLO', municipality: 'OSLO', stationHolders: ['MET.NO'] }, { '@type': 'SensorSystem', id: 'SN50540', name: 'BERGEN - FLORIDA', shortName: 'Florida', country: 'Norge', countryCode: 'NO', geometry: { '@type': 'Point', coordinates: [5.3327, 60.383] }, masl: 12, validFrom: '1949-11-01T00:00:00.000Z', county: 'VESTLAND', municipality: 'BERGEN', stationHolders: ['MET.NO'] }]);
    if (req.path === '/observations/v0.jsonld') {
      const [a, b] = String(req.query.get('referencetime')).split('/').map(Date.parse);
      if (!(a < b) || b - a > 31 * 86400000) return { status: 400, json: { error: { code: 400, message: 'Bad request', reason: 'bad referencetime' } } };
      const list = (data[req.query.get('sources')] || []).filter((d) => Date.parse(d.referenceTime) >= a && Date.parse(d.referenceTime) < b);
      if (!list.length) return { status: 404, json: { '@type': 'ErrorResponse', error: { code: 404, message: 'Not found', reason: 'No data found', help: 'Try a different time range' } } };
      return wrap(list);
    }
    return { status: 404, json: { error: { code: 404, message: 'Not found', reason: 'No such endpoint' } } };
  };
  return { handler, advance: () => { data.SN18700.push(obs('SN18700', '2026-12-21T06:00:00.000Z', -2.0, 4.0)); data.SN50540.push(obs('SN50540', '2026-12-21T06:00:00.000Z', 5.5)); } };
};

module.exports = { createFrostApi, ORIGIN };
