'use strict';
// Recorded PokeAPI v2 for the tests, written by hand in the shape of its
// documentation (pokeapi.co/docs/v2); NOT captured from the real API. Values
// are made up in its shape.
//
// No key. Lists (pokemon, type, ability) take limit and offset and answer
// { count, next, previous, results: [{ name, url }] }; /pokemon/<id> answers
// one Pokémon, and an unknown one is HTTP 404 with the text "Not Found".

const ORIGIN = 'https://pokeapi.co';
const B = 'https://pokeapi.co/api/v2';

const createPokeApi = () => {
  let count = 3;
  let calls = 0;
  const names = ['bulbasaur', 'ivysaur', 'venusaur', 'charmander', 'charmeleon'];
  const page = (all, q, path) => {
    const limit = Number(q.get('limit') || 20); const offset = Number(q.get('offset') || 0);
    return { json: { count: all.length, next: offset + limit < all.length ? `${B}${path}?offset=${offset + limit}&limit=${limit}` : null, previous: null, results: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, text: 'Too Many Requests' };
    const pk = names.slice(0, count).map((n, i) => ({ name: n, url: `${B}/pokemon/${i + 1}/` }));
    if (req.path === '/api/v2/pokemon') return page(pk, req.query, '/pokemon');
    if (req.path === '/api/v2/type') return page(['normal', 'fire', 'grass', 'poison'].map((n, i) => ({ name: n, url: `${B}/type/${i + 1}/` })), req.query, '/type');
    if (req.path === '/api/v2/ability') return page(['overgrow', 'blaze'].map((n, i) => ({ name: n, url: `${B}/ability/${i + 65}/` })), req.query, '/ability');
    const m = req.path.match(/^\/api\/v2\/pokemon\/(\d+)$/);
    if (m && Number(m[1]) <= count) {
      const id = Number(m[1]); const fire = id > 3;
      return { json: { id, name: names[id - 1], base_experience: 60 + id, height: 7 + id, weight: 69 * id, order: id, is_default: true, species: { name: names[id - 1], url: `${B}/pokemon-species/${id}/` }, types: fire ? [{ slot: 1, type: { name: 'fire', url: `${B}/type/10/` } }] : [{ slot: 1, type: { name: 'grass', url: `${B}/type/12/` } }, { slot: 2, type: { name: 'poison', url: `${B}/type/4/` } }], abilities: [{ ability: { name: fire ? 'blaze' : 'overgrow', url: '' }, is_hidden: false, slot: 1 }], stats: [{ base_stat: 45 + id, effort: 0, stat: { name: 'hp', url: '' } }, { base_stat: 45, effort: 0, stat: { name: 'speed', url: '' } }], sprites: { front_default: `https://example.com/sprites/${id}.png` }, moves: [], forms: [] } };
    }
    return { status: 404, text: 'Not Found' };
  };
  return { handler, advance: () => { count = 5; } };
};

module.exports = { createPokeApi, ORIGIN };
