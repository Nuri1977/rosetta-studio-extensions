'use strict';
// Code the npm config cannot say on its own.
//
// - versions: a package document keeps its versions in an object keyed by
//   version, and their publish times in another (time); this makes one
//   record per version.

const versions = (body) => {
  const all = body && body.versions && typeof body.versions === 'object' ? body.versions : {};
  const time = (body && body.time) || {};
  return Object.entries(all).map(([version, v]) => {
    const deps = (v && v.dependencies) || {};
    const lic = v && v.license;
    return {
      package: body.name, version, published: time[version] ?? null,
      deprecated: v && typeof v.deprecated === 'string' ? v.deprecated : null,
      license: lic && typeof lic === 'object' ? lic.type ?? null : lic ?? null,
      node_engine: (v && v.engines && v.engines.node) || null,
      dependencies: deps, dependency_count: Object.keys(deps).length,
      unpacked_size: v && v.dist ? v.dist.unpackedSize ?? null : null, file_count: v && v.dist ? v.dist.fileCount ?? null : null,
      tarball: v && v.dist ? v.dist.tarball ?? null : null, integrity: v && v.dist ? v.dist.integrity ?? null : null,
    };
  });
};

module.exports = { versions };
