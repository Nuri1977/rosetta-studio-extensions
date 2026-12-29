'use strict';
// Recorded SWAPI for the tests, written by hand in the shape of the documented
// API (swapi.dev/documentation: /api/<resource>/ pages of 10 with count, next,
// previous and results); NOT captured from the real service. The entries are
// made up, not the real ones.

const ORIGIN = 'https://swapi.dev';
const U = (r, i) => `${ORIGIN}/api/${r}/${i}/`;
const at = '2014-12-10T14:23:31.880000Z';

const createSwapiApi = () => {
  const make = { films: (i) => ({ title: `Film ${i}`, episode_id: i, opening_crawl: 'A long time ago...', director: 'Director', producer: 'Producer', release_date: `19${77 + i}-05-25`, characters: [U('people', 1)], planets: [U('planets', 1)], starships: [], vehicles: [], species: [] }),
    people: (i) => ({ name: `Person ${i}`, height: '172', mass: '77', hair_color: 'blond', skin_color: 'fair', eye_color: 'blue', birth_year: '19BBY', gender: 'n/a', homeworld: U('planets', 1), films: [U('films', 1)], species: [], vehicles: [], starships: [] }),
    planets: (i) => ({ name: `Planet ${i}`, rotation_period: '23', orbital_period: '304', diameter: '10465', climate: 'arid', gravity: '1 standard', terrain: 'desert', surface_water: '1', population: '200000', residents: [], films: [U('films', 1)] }),
    species: (i) => ({ name: `Species ${i}`, classification: 'mammal', designation: 'sentient', average_height: '180', skin_colors: 'caucasian', hair_colors: 'brown', eye_colors: 'brown', average_lifespan: '120', homeworld: null, language: 'Basic', people: [], films: [] }),
    starships: (i) => ({ name: `Starship ${i}`, model: 'Model', manufacturer: 'Maker', cost_in_credits: 'unknown', length: '150', max_atmosphering_speed: '950', crew: '30', passengers: '600', cargo_capacity: '3000000', consumables: '1 year', hyperdrive_rating: '2.0', MGLT: '60', starship_class: 'corvette', pilots: [], films: [] }),
    vehicles: (i) => ({ name: `Vehicle ${i}`, model: 'Model', manufacturer: 'Maker', cost_in_credits: '150000', length: '36.8', max_atmosphering_speed: '30', crew: '46', passengers: '30', cargo_capacity: '50000', consumables: '2 months', vehicle_class: 'wheeled', pilots: [], films: [] }) };
  const counts = { films: 6, people: 23, planets: 12, species: 3, starships: 4, vehicles: 2 };
  const all = {};
  const add = (r, i) => { all[r].push({ ...make[r](i), created: at, edited: at, url: U(r, i) }); };
  for (const r of Object.keys(make)) { all[r] = []; for (let i = 1; i <= counts[r]; i += 1) add(r, i); }
  const handler = (req) => {
    const m = req.path.match(/^\/api\/([a-z]+)\/$/);
    if (m && all[m[1]]) {
      const page = Number(req.query.get('page') || 1); const list = all[m[1]];
      if (page < 1 || (page - 1) * 10 >= list.length && page > 1) return { status: 404, json: { detail: 'Not found' } };
      const next = page * 10 < list.length ? `${ORIGIN}/api/${m[1]}/?page=${page + 1}` : null;
      return { json: { count: list.length, next, previous: page > 1 ? `${ORIGIN}/api/${m[1]}/?page=${page - 1}` : null, results: list.slice((page - 1) * 10, page * 10) } };
    }
    return { status: 404, json: { detail: 'Not found' } };
  };
  return { handler, advance: () => { add('people', 24); } };
};

module.exports = { createSwapiApi, ORIGIN };
