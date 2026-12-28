'use strict';
// Recorded Transport for London Unified API for the tests, written by hand in
// the shape of its documentation (api.tfl.gov.uk, the Line and BikePoint
// calls); NOT captured from the real API. Every value in it is made up.
//
// The app_key query parameter is optional. /Line/Mode/<modes> answers the
// lines of modes separated by commas, /Line/Mode/<modes>/Status the same
// lines with lineStatuses, and /BikePoint every docking station with its
// counts as text in additionalProperties. An unknown mode is HTTP 404 with
// an ApiError { exceptionType, httpStatusCode, message }.

const ORIGIN = 'https://api.tfl.gov.uk';
const LINES = { tube: [['victoria', 'Victoria'], ['central', 'Central']], dlr: [['dlr', 'DLR']] };

const createTflApi = () => {
  let late = false;
  let calls = 0;
  const bad = (path, mode) => ({ status: 404, json: { $type: 'Tfl.Apps.Api.Models.ApiError, Tfl.Apps.Api.Models', timestampUtc: '2026-12-28T08:00:00Z', exceptionType: 'EntityNotFoundException', httpStatusCode: 404, httpStatus: 'NotFound', relativeUri: path, message: `The following mode id is not recognised: ${mode}` } });
  const line = ([id, name], mode, status) => ({ $type: 'Tfl.Api.Presentation.Entities.Line, Tfl.Api.Presentation.Entities', id, name, modeName: mode, disruptions: [], created: '2026-12-01T10:00:00.000Z', modified: '2026-12-01T10:00:00.000Z', lineStatuses: status ? (id === 'central' && late ? [{ id: 0, statusSeverity: 9, statusSeverityDescription: 'Minor Delays', reason: 'Central Line: Minor delays due to an earlier signal failure.', created: '0001-01-01T00:00:00', validityPeriods: [{ fromDate: '2026-12-28T07:00:00Z', toDate: '2026-12-28T12:00:00Z', isNow: true }], disruption: { category: 'RealTime', categoryDescription: 'RealTime', description: 'Minor delays due to an earlier signal failure.', closureText: 'minorDelays' } }, { id: 0, statusSeverity: 10, statusSeverityDescription: 'Good Service', created: '0001-01-01T00:00:00', validityPeriods: [] }] : [{ id: 0, statusSeverity: 10, statusSeverityDescription: 'Good Service', created: '0001-01-01T00:00:00', validityPeriods: [] }]) : [], routeSections: [], serviceTypes: [{ $type: 'Tfl.Api.Presentation.Entities.LineServiceTypeInfo, Tfl.Api.Presentation.Entities', name: 'Regular', uri: `/Line/Route?ids=${name}&serviceTypes=Regular` }], crowding: { $type: 'Tfl.Api.Presentation.Entities.Crowding, Tfl.Api.Presentation.Entities' } });
  const props = (o) => Object.entries(o).map(([key, value]) => ({ $type: 'Tfl.Api.Presentation.Entities.AdditionalProperties, Tfl.Api.Presentation.Entities', category: 'Description', key, sourceSystemKey: 'BikePoints', value, modified: '2026-12-28T07:55:00.000Z' }));
  const handler = (req) => {
    calls += 1;
    if (calls === 4) return { status: 429, json: { statusCode: 429, message: 'Rate limit is exceeded. Try again in 1 seconds.' } };
    const m = /^\/Line\/Mode\/([^/]+)(\/Status)?$/.exec(req.path);
    if (m) {
      const modes = decodeURIComponent(m[1]).split(',');
      const unknown = modes.find((x) => !LINES[x]);
      if (unknown) return bad(req.path, unknown);
      return { json: modes.flatMap((mode) => LINES[mode].map((l) => line(l, mode, !!m[2]))) };
    }
    if (req.path === '/BikePoint') {
      return { json: [1, 2].map((k) => ({ $type: 'Tfl.Api.Presentation.Entities.Place, Tfl.Api.Presentation.Entities', id: `BikePoints_${k}`, url: `/Place/BikePoints_${k}`, commonName: k === 1 ? 'River Street , Clerkenwell' : 'Phillimore Gardens, Kensington', placeType: 'BikePoint', lat: 51.529163 - k * 0.01, lon: -0.10997 - k * 0.01, additionalProperties: props({ TerminalName: String(1000 + k), Installed: 'true', Locked: k === 2 && late ? 'true' : 'false', Temporary: 'false', NbBikes: String(5 + k), NbEmptyDocks: String(14 - k), NbDocks: '19', NbStandardBikes: String(4 + k), NbEBikes: '1' }), children: [], childrenUrls: [] })) };
    }
    return { status: 404, json: { message: 'Resource not found' } };
  };
  return { handler, advance: () => { late = true; } };
};

module.exports = { createTflApi, ORIGIN };
