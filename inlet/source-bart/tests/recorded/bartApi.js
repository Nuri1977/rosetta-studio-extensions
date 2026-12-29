'use strict';
// Recorded BART API for the tests, written by hand in the shape of the
// documented Legacy API (api.bart.gov/docs: stn.aspx?cmd=stns,
// route.aspx?cmd=routes, etd.aspx?cmd=etd&orig= and bsa.aspx?cmd=bsa, each
// with key and json=y, under "root"); NOT captured from the real service. The
// departures are made up.

const ORIGIN = 'https://api.bart.gov';
const root = (o) => ({ json: { '?xml': { '@version': '1.0', '@encoding': 'utf-8' }, root: { uri: { '#cdata-section': 'https://api.bart.gov/api/' }, date: '12/27/2026', time: '10:05:00 AM PST', ...o, message: '' } } });
const est = (minutes, color) => ({ minutes, platform: '2', direction: 'South', length: '8', color, hexcolor: '#ffff33', bikeflag: '1', delay: '0', cancelflag: '0', dynamicflag: '0' });

const createBartApi = () => {
  let bsa = [{ station: 'BART', description: { '#cdata-section': 'No delays reported.' }, sms_text: { '#cdata-section': 'No delays reported.' } }];
  const handler = (req) => {
    if (req.query.get('key') !== 'MW9S-E7SL-26DU-VV8V' || req.query.get('json') !== 'y') return { status: 400, json: { root: { message: { error: { text1: 'Invalid key', text2: 'The api key was missing or invalid.' } } } } };
    const cmd = req.query.get('cmd');
    if (req.path === '/api/stn.aspx' && cmd === 'stns') return root({ stations: { station: [{ name: '12th St. Oakland City Center', abbr: '12TH', gtfs_latitude: '37.803768', gtfs_longitude: '-122.271450', address: '1245 Broadway', city: 'Oakland', county: 'alameda', state: 'CA', zipcode: '94612' }, { name: 'Embarcadero', abbr: 'EMBR', gtfs_latitude: '37.792874', gtfs_longitude: '-122.397020', address: '298 Market Street', city: 'San Francisco', county: 'sanfrancisco', state: 'CA', zipcode: '94111' }] } });
    if (req.path === '/api/route.aspx' && cmd === 'routes') return root({ routes: { route: [{ name: 'Oakland Airport to Coliseum', abbr: 'OAKL-COLS', routeID: 'ROUTE 19', number: '19', hexcolor: '#b0bec7', color: 'BEIGE' }] } });
    if (req.path === '/api/etd.aspx' && cmd === 'etd') {
      if (req.query.get('orig') !== 'ALL') return { status: 400, json: { root: { message: { error: { text1: 'Invalid orig', text2: 'The orig station parameter is missing or invalid.' } } } } };
      return root({ station: [{ name: '12th St. Oakland City Center', abbr: '12TH', etd: [{ destination: 'Millbrae', abbreviation: 'MLBR', limited: '0', estimate: [est('4', 'YELLOW'), est('19', 'YELLOW')] }, { destination: 'Richmond', abbreviation: 'RICH', limited: '0', estimate: [est('Leaving', 'RED')] }] }, { name: 'Embarcadero', abbr: 'EMBR', etd: [{ destination: 'Antioch', abbreviation: 'ANTC', limited: '1', estimate: [est('7', 'YELLOW')] }] }] });
    }
    if (req.path === '/api/bsa.aspx' && cmd === 'bsa') return root({ bsa });
    return { status: 404, json: { root: { message: { error: { text1: 'Invalid cmd' } } } } };
  };
  return { handler, advance: () => { bsa = [{ '@id': '412', station: 'EMBR', type: 'DELAY', description: { '#cdata-section': 'A 10-minute delay at Embarcadero in the SFO direction.' }, sms_text: { '#cdata-section': '10-min delay at EMBR SFO dir.' }, posted: 'Sun Dec 27 2026 10:02 AM PST', expires: 'Thu Dec 31 2037 11:59 PM PST' }]; } };
};

module.exports = { createBartApi, ORIGIN };
