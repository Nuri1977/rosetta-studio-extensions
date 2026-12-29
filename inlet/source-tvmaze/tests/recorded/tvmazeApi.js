'use strict';
// Recorded TVmaze answers for the tests, written by hand in the shape of the
// TVmaze API documentation (www.tvmaze.com/api); NOT captured from the real
// service. Every name in it is made up.
//
// Answers are plain objects and lists; a missing show is a 404
// { name, message, code, status }. One 429 on the way.

const ORIGIN = 'https://api.tvmaze.com';
const DAY = 86400000;

const createTvmazeApi = (today) => {
  let calls = 0;
  const shows = { 82: 'Recorded Kingdoms', 169: 'Sample Street' };
  const show = (id) => ({ id: Number(id), name: shows[id], type: 'Scripted', language: 'English', genres: ['Drama'], status: 'Ended', runtime: 60, averageRuntime: 61, premiered: '2011-04-17', ended: '2019-05-19', officialSite: 'https://tv.example', rating: { average: 8.9 }, weight: 99, network: { id: 8, name: 'Recorded Network', country: { code: 'US' } }, webChannel: null, externals: { imdb: `tt0${id}`, thetvdb: 1000 + Number(id) }, summary: '<p>Made up.</p>', updated: 1704067200 });
  const seasons = (id) => [1, 2, 3].map((n) => ({ id: Number(id) * 10 + n, number: n, name: '', episodeOrder: 10, premiereDate: `201${n}-04-17`, endDate: `201${n}-06-19`, network: { name: 'Recorded Network' }, summary: null }));
  const episodes = (id) => Array.from({ length: 30 }, (_, k) => ({ id: Number(id) * 1000 + k, name: `Episode ${k + 1}`, season: Math.floor(k / 10) + 1, number: (k % 10) + 1, type: 'regular', airdate: '2012-04-01', airtime: '21:00', airstamp: '2012-04-02T01:00:00+00:00', runtime: 60, rating: { average: 8.1 }, summary: null }));
  const cast = (id) => [1, 2, 3, 4].map((k) => ({ person: { id: Number(id) * 100 + k, name: `Actor ${k}`, country: { code: 'GB' }, birthday: '1980-01-01' }, character: { id: Number(id) * 100 + 50 + k, name: `Role ${k}` }, self: false, voice: false }));
  const sched = {};
  for (let d = 1; d <= 3; d += 1) {
    const date = new Date(today - d * DAY).toISOString().slice(0, 10);
    sched[date] = [1, 2, 3].map((k) => ({ id: 900000 + d * 10 + k, name: `Tonight ${k}`, season: 1, number: k, type: 'regular', airdate: date, airtime: '20:00', airstamp: `${date}T00:30:00+00:00`, runtime: 30, show: { id: 500 + k, name: `Daily ${k}`, network: { name: 'Recorded Network' } } }));
  }
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { name: 'Too Many Requests', message: 'Slow down', code: 0, status: 429 } };
    const m = req.path.match(/^\/shows\/(\d+)(\/(seasons|episodes|cast))?$/);
    if (m && shows[m[1]]) return { json: m[3] === 'seasons' ? seasons(m[1]) : m[3] === 'episodes' ? episodes(m[1]) : m[3] === 'cast' ? cast(m[1]) : show(m[1]) };
    if (req.path === '/schedule') return { json: req.query.get('country') === 'GB' ? sched[req.query.get('date')] || [] : [] };
    return { status: 404, json: { name: 'Not Found', message: '', code: 0, status: 404 } };
  };
  const advance = () => { const date = new Date(today - DAY).toISOString().slice(0, 10); sched[date].push({ ...sched[date][0], id: 999999, name: 'Late addition', airstamp: `${date}T00:45:00+00:00` }); };
  return { handler, advance };
};

module.exports = { createTvmazeApi, ORIGIN };
