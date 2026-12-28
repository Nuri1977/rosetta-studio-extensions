'use strict';
// Recorded Jolpica F1 answers for the tests, written by hand in the shape of
// the Jolpica F1 API documentation (github.com/jolpica/jolpica-f1, the
// Ergast-compatible /ergast/f1 endpoints); NOT captured from the real
// service. Every driver, team and race in it is made up.
//
// Every answer is { MRData: { series, url, limit, offset, total, <X>Table:
// { <X>s: [...] } } } with numbers as text; limit is at most 100. Results
// are paged by result, so one race can be split over two pages.

const ORIGIN = 'https://api.jolpi.ca';
const P = '/ergast/f1';
const DRIVERS = ['sample_one', 'sample_two', 'sample_three', 'sample_four', 'sample_five', 'sample_six'];
const TEAMS = ['red_sample', 'blue_sample', 'green_sample'];

const createJolpicaApi = () => {
  let seasons = [2019, 2020, 2021, 2022, 2023, 2024];
  const racesOf = (y) => Array.from({ length: y === seasons[seasons.length - 1] ? 6 : 20 }, (_, i) => ({ season: String(y), round: String(i + 1), url: 'https://en.wikipedia.org/wiki/Sample', raceName: `Sample Grand Prix ${i + 1}`, Circuit: { circuitId: `circuit_${i % 10}`, circuitName: `Circuit ${i % 10}`, Location: { lat: '45.5', long: '9.2', locality: 'Sampletown', country: 'Italy' } }, date: `${y}-${String(3 + (i / 2 | 0)).padStart(2, '0')}-${String(1 + (i % 2) * 14).padStart(2, '0')}`, time: '13:00:00Z', ...(i % 5 === 0 ? { Sprint: { date: `${y}-03-0${1 + (i % 2)}` } } : {}), Qualifying: { date: `${y}-03-01` } }));
  const results = (race) => DRIVERS.map((d, k) => ({ number: String(k + 1), position: String(k + 1), positionText: String(k + 1), points: String([25, 18, 15, 12, 10, 8][k]), Driver: { driverId: d }, Constructor: { constructorId: TEAMS[k % 3] }, grid: String(6 - k), laps: '57', status: k === 5 ? 'Retired' : 'Finished', ...(k < 5 ? { Time: { millis: String(5400000 + k * 1000), time: k ? `+${k}.000` : '1:30:00.000' } } : {}), FastestLap: { rank: String(k + 1), lap: '40', Time: { time: '1:20.000' } } }));
  const page = (q, total, slice) => {
    const limit = Number(q.get('limit') || 30); const offset = Number(q.get('offset') || 0);
    if (limit > 100) return { error: { status: 400, json: { detail: 'Limit value is too large, maximum is 100' } } };
    return { limit, offset, meta: { xmlns: '', series: 'f1', url: 'http://api.jolpi.ca/ergast/f1/x.json', limit: String(limit), offset: String(offset), total: String(total) }, take: slice };
  };
  const answer = (q, list, table, key, extra = {}) => { const pg = page(q, list.length); if (pg.error) return pg.error; return { json: { MRData: { ...pg.meta, [table]: { ...extra, [key]: list.slice(pg.offset, pg.offset + pg.limit) } } } }; };
  const handler = (req) => {
    const p = req.path.replace(P, '');
    const q = req.query;
    if (p === '/seasons.json') return answer(q, seasons.map((s) => ({ season: String(s), url: 'https://en.wikipedia.org/wiki/Sample' })), 'SeasonTable', 'Seasons');
    if (p === '/circuits.json') return answer(q, Array.from({ length: 10 }, (_, i) => racesOf(2024)[0].Circuit).map((c, i) => ({ ...c, circuitId: `circuit_${i}`, circuitName: `Circuit ${i}` })), 'CircuitTable', 'Circuits');
    if (p === '/drivers.json') return answer(q, DRIVERS.map((d, k) => ({ driverId: d, permanentNumber: String(k + 1), code: d.slice(7, 10).toUpperCase(), url: 'https://en.wikipedia.org/wiki/Sample', givenName: 'Sample', familyName: d, dateOfBirth: '1990-05-0' + (k + 1), nationality: 'Macedonian' })), 'DriverTable', 'Drivers');
    if (p === '/constructors.json') return answer(q, TEAMS.map((t) => ({ constructorId: t, url: 'https://en.wikipedia.org/wiki/Sample', name: t.replace('_', ' '), nationality: 'Italian' })), 'ConstructorTable', 'Constructors');
    let m = p.match(/^\/(\d{4})\/races\.json$/);
    if (m) return answer(q, seasons.includes(Number(m[1])) ? racesOf(Number(m[1])) : [], 'RaceTable', 'Races', { season: m[1] });
    m = p.match(/^\/(\d{4})\/results\.json$/);
    if (m) {
      const flat = seasons.includes(Number(m[1])) ? racesOf(Number(m[1])).flatMap((r) => results(r).map((x) => ({ r, x }))) : [];
      const pg = page(q, flat.length); if (pg.error) return pg.error;
      const races = [];
      for (const { r, x } of flat.slice(pg.offset, pg.offset + pg.limit)) {
        const { Qualifying, Sprint, ...race } = r;
        if (!races.length || races[races.length - 1].round !== r.round) races.push({ ...race, Results: [] });
        races[races.length - 1].Results.push(x);
      }
      return { json: { MRData: { ...pg.meta, RaceTable: { season: m[1], Races: races } } } };
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { seasons = [...seasons, 2025]; };
  return { handler, advance };
};

module.exports = { createJolpicaApi, ORIGIN };
