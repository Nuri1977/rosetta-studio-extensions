'use strict';
// Recorded data.police.uk answers for the tests, written by hand in the
// shape of the data.police.uk API documentation (data.police.uk/docs); NOT
// captured from the real service. Every crime and stop in it is made up.
//
// /crimes-street-dates is [{ date: 'YYYY-MM', 'stop-and-search': [force
// ids] }], newest first. /crimes-street/all-crime and /stops-street take
// lat and lng (a one-mile circle) or poly (lat,lng points joined by colons)
// and date (YYYY-MM), and are plain lists. A bad request is a 400 with a
// short text; no auth.

const ORIGIN = 'https://data.police.uk';

const createPoliceUkApi = (now) => {
  const month = (back) => { const d = new Date(now); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - back); return d.toISOString().slice(0, 7); };
  let latest = 2; // months published lag behind
  const crimes = {};
  const crimesOf = (m, k) => (crimes[m] = crimes[m] || Array.from({ length: k }, (_, i) => ({ category: i % 3 ? 'anti-social-behaviour' : 'burglary', location_type: 'Force', location: { latitude: '52.6297', street: { id: 884000 + i, name: 'On or near Sample Street' }, longitude: '-1.1316' }, context: '', outcome_status: i % 3 ? null : { category: 'Under investigation', date: m }, persistent_id: i % 3 ? '' : `persist${m}${i}`, id: Number(`${m.replace('-', '')}${String(i).padStart(3, '0')}`), location_subtype: '', month: m })));
  const stops = (m) => Array.from({ length: 4 }, (_, i) => ({ age_range: '18-24', outcome: i % 2 ? 'A no further action disposal' : 'Arrest', involved_person: true, self_defined_ethnicity: 'Other ethnic group - Not stated', gender: i % 2 ? 'Male' : 'Female', legislation: 'Misuse of Drugs Act 1971 (section 23)', outcome_linked_to_object_of_search: i % 2 === 0, datetime: `${m}-1${i}T20:30:00+00:00`, removal_of_more_than_outer_clothing: false, outcome_object: { id: 'bu-arrest', name: 'Arrest' }, location: { latitude: '52.6300', street: { id: 884100, name: 'On or near Park' }, longitude: '-1.1310' }, operation: false, officer_defined_ethnicity: 'White', type: 'Person search', operation_name: null, object_of_search: 'Controlled drugs' }));
  const handler = (req) => {
    if (req.path === '/api/crimes-street-dates') return { json: Array.from({ length: 36 }, (_, k) => ({ date: month(latest + k), 'stop-and-search': month(latest + k) === month(3) ? [] : ['leicestershire', 'west-midlands'] })) };
    if (req.path === '/api/forces') return { json: [{ id: 'leicestershire', name: 'Leicestershire Police' }, { id: 'west-midlands', name: 'West Midlands Police' }] };
    const m = req.query.get('date');
    const area = req.query.get('poly') || (req.query.get('lat') && req.query.get('lng'));
    if (!area || !/^\d{4}-\d{2}$/.test(m || '')) return { status: 400, text: 'Bad request' };
    const back = [0, 1, 2, 3, 4, 5, 6, 7].find((b) => month(b) === m);
    if (req.path === '/api/crimes-street/all-crime') return { json: crimesOf(m, 20 + back) };
    if (req.path === '/api/stops-street') return { json: stops(m) };
    return { status: 404, text: 'Not found' };
  };
  const advance = () => { latest -= 1; };
  return { handler, advance, month };
};

module.exports = { createPoliceUkApi, ORIGIN };
