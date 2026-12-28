'use strict';
// Code the PyPI config cannot say on its own.
//
// - releases and files: the project document keeps its files in an object
//   keyed by version (releases); these make one record per version and one
//   per file.

const list = (body) => Object.entries((body && body.releases) || {});
const project = (body) => (body && body.info && body.info.name) || null;

const releases = (body) => list(body).map(([version, files]) => {
  const fs = Array.isArray(files) ? files : [];
  const times = fs.map((f) => f.upload_time_iso_8601).filter(Boolean).sort();
  return {
    project: project(body), version, uploaded: times[0] ?? null, file_count: fs.length,
    total_size: fs.reduce((n, f) => n + (Number(f.size) || 0), 0),
    yanked: fs.length ? fs.every((f) => f.yanked === true) : false,
    yanked_reason: (fs.find((f) => f.yanked_reason) || {}).yanked_reason ?? null,
    requires_python: (fs.find((f) => f.requires_python) || {}).requires_python ?? null,
    has_wheel: fs.some((f) => f.packagetype === 'bdist_wheel'), has_sdist: fs.some((f) => f.packagetype === 'sdist'),
  };
});

const files = (body) => list(body).flatMap(([version, fs]) => (Array.isArray(fs) ? fs : []).map((f) => ({
  project: project(body), version, filename: f.filename, packagetype: f.packagetype ?? null, python_version: f.python_version ?? null,
  requires_python: f.requires_python ?? null, size: f.size ?? null, uploaded: f.upload_time_iso_8601 ?? null,
  sha256: (f.digests && f.digests.sha256) || null, md5: (f.digests && f.digests.md5) || f.md5_digest || null, yanked: f.yanked === true, url: f.url ?? null,
})));

module.exports = { releases, files };
