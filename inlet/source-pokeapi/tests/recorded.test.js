'use strict';
// End to end against recorded PokeAPI answers (tests/recorded/pokeApi.js,
// sample data written by hand in the shape of the PokeAPI documentation, not
// captured from the real API): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then two
// more Pokémon and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPokeApi, ORIGIN } = require('./recorded/pokeApi');
const connector = require('../main');

const api = createPokeApi();

runRecordedApiSuite({
  name: 'PokeAPI',
  type: 'source-pokeapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: {},
  streams: ['pokemon', 'pokemon_details', 'types', 'abilities'],
  first: { pokemon: 3, pokemon_details: 3, types: 4, abilities: 2 },
  second: { pokemon: 5, pokemon_details: 5, types: 4, abilities: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/pokemon/5'), 'reads the details of a new Pokémon');
    const [p] = await warehouse('SELECT name, species, types, stats, weight FROM raw.pokemon_details WHERE id = 1');
    assert.deepEqual({ ...p, types: JSON.parse(p.types), stats: JSON.parse(p.stats) }, { name: 'bulbasaur', species: 'bulbasaur', types: ['grass', 'poison'], stats: { hp: 46, speed: 45 }, weight: 69n });
    const [a] = await warehouse("SELECT id FROM raw.abilities WHERE name = 'blaze'");
    assert.equal(a.id, 66n);
  },
});
