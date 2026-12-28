'use strict';
// Code the Hex.pm config cannot say on its own.
//
// - releases: a package document lists its releases, and keeps the retired
//   ones in another object keyed by version (retirements); this makes one
//   record per release with its retirement.

const releases = (body) => {
  const retired = (body && body.retirements) || {};
  return ((body && body.releases) || []).map((r) => {
    const why = retired[r.version];
    return { package: body.name, version: r.version, inserted_at: r.inserted_at ?? null, has_docs: r.has_docs ?? null, retired: Boolean(why), retirement_reason: why ? why.reason ?? null : null, retirement_message: why ? why.message ?? null : null, url: r.url ?? null };
  });
};

module.exports = { releases };
