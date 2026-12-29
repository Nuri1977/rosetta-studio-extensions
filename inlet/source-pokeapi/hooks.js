'use strict';
// Code the PokeAPI config cannot say on its own.
//
// - statsOf: a Pokémon's stats come as [{ base_stat, stat: { name } }]; this
//   makes one object of them by name, such as { hp: 45, speed: 45 }.

const statsOf = (stats) => Object.fromEntries((stats || []).map((s) => [s.stat && s.stat.name, s.base_stat]));

module.exports = { statsOf };
