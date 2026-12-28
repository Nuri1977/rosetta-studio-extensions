'use strict';
// Code the RubyGems config cannot say on its own.
//
// - dependencies: a gem document keeps the latest version's dependencies in
//   two lists (runtime and development); this makes one record per
//   dependency, with its kind.

const dependencies = (body) => {
  const deps = (body && body.dependencies) || {};
  return ['runtime', 'development'].flatMap((kind) => (Array.isArray(deps[kind]) ? deps[kind] : []).map((d) => ({
    gem: body.name, version: body.version ?? null, kind, dependency: d.name, requirements: d.requirements ?? null,
  })));
};

module.exports = { dependencies };
