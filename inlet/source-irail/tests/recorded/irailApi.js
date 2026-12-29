'use strict';
// Recorded iRail API for the tests, written by hand in the shape of the
// documented API (docs.irail.be: stations/, liveboard/?id=&arrdep=departure
// and disturbances/, all with format=json); NOT captured from the real
// service. The trains and times in it are made up.

const ORIGIN = 'https://api.irail.be';
const st = (id, name, x, y) => ({ '@id': `http://irail.be/stations/NMBS/${id.slice(8)}`, id, locationX: x, locationY: y, standardname: name, name });

const createIrailApi = () => {
  const departures = [
    { id: '0', delay: '0', station: 'Brussels-South/Brussels-Midi', stationinfo: { id: 'BE.NMBS.008814001', name: 'Brussels-South/Brussels-Midi' }, time: '1766826000', vehicle: 'BE.NMBS.IC1832', vehicleinfo: { name: 'BE.NMBS.IC1832', shortname: 'IC 1832', number: '1832', type: 'IC' }, platform: '4', platforminfo: { name: '4', normal: '1' }, canceled: '0', left: '0', isExtra: '0', departureConnection: 'http://irail.be/connections/8892007/20261227/IC1832', occupancy: { name: 'low' } },
    { id: '1', delay: '180', station: 'Antwerp-Central', stationinfo: { id: 'BE.NMBS.008821006', name: 'Antwerp-Central' }, time: '1766826600', vehicle: 'BE.NMBS.IC2131', vehicleinfo: { name: 'BE.NMBS.IC2131', shortname: 'IC 2131', number: '2131', type: 'IC' }, platform: '7', platforminfo: { name: '7', normal: '0' }, canceled: '0', left: '0', isExtra: '0', departureConnection: 'http://irail.be/connections/8892007/20261227/IC2131', occupancy: { name: 'medium' } },
  ];
  const handler = (req) => {
    if (req.query.get('format') !== 'json') return { text: '<?xml version="1.0"?><stations/>' };
    if (req.path === '/stations/') return { json: { version: '1.3', timestamp: '1766826000', station: [st('BE.NMBS.008892007', 'Gent-Sint-Pieters', '3.710675', '51.035896'), st('BE.NMBS.008814001', 'Brussel-Zuid/Bruxelles-Midi', '4.336531', '50.835707'), st('BE.NMBS.008821006', 'Antwerpen-Centraal', '4.421101', '51.2172')] } };
    if (req.path === '/disturbances/') return { json: { version: '1.3', timestamp: '1766826000', disturbance: [{ id: '0', title: 'Gent-Sint-Pieters - Brussel-Zuid: Works', description: 'Fewer trains because of works.', link: 'https://www.belgiantrain.be/en/travel-info/current-traffic', type: 'planned', timestamp: '1766800000', richtext: '' }] } };
    if (req.path === '/liveboard/') {
      if (req.query.get('id') !== 'BE.NMBS.008892007') return { status: 404, json: { error: 404, message: 'Could not find station' } };
      return { json: { version: '1.3', timestamp: '1766826000', station: 'Ghent-Sint-Pieters', stationinfo: { id: 'BE.NMBS.008892007' }, departures: { number: String(departures.length), departure: departures } } };
    }
    return { status: 404, json: { error: 404, message: 'Not found' } };
  };
  return { handler, advance: () => { departures[1] = { ...departures[1], delay: '300', left: '1' }; departures.push({ ...departures[0], id: '2', time: '1766829600', vehicle: 'BE.NMBS.IC1833', vehicleinfo: { name: 'BE.NMBS.IC1833', shortname: 'IC 1833', number: '1833', type: 'IC' }, canceled: '1' }); } };
};

module.exports = { createIrailApi, ORIGIN };
