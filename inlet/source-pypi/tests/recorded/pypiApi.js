'use strict';
// Recorded PyPI JSON API for the tests, written by hand in the shape of its
// documentation (docs.pypi.org/api/json/); NOT captured from the real API.
// Every project, version, file and vulnerability in it is made up.
//
// No key. /pypi/<project>/json answers { info, last_serial, releases:
// { version: [file] }, urls, vulnerabilities }; an unknown project is HTTP
// 404 { message: "Not Found" }.

const ORIGIN = 'https://pypi.org';

const file = (name, v, type, day) => ({ filename: `${name.replace(/-/g, '_')}-${v}${type === 'sdist' ? '.tar.gz' : '-py3-none-any.whl'}`, packagetype: type, python_version: type === 'sdist' ? 'source' : 'py3', requires_python: '>=3.9', size: type === 'sdist' ? 2000 : 1000, upload_time_iso_8601: `${day}T10:00:00.000000Z`, upload_time: `${day}T10:00:00`, digests: { sha256: `sha-${v}-${type}`, md5: `md5-${v}` }, md5_digest: `md5-${v}`, yanked: v === '0.9.0', yanked_reason: v === '0.9.0' ? 'Broken build' : null, url: `https://files.example.org/${name}-${v}` });

const doc = (name, versions) => ({
  info: { name, version: versions[versions.length - 1][0], summary: `The ${name} project`, license: 'MIT', author: 'Ada', author_email: 'ada@example.com', maintainer: null, requires_python: '>=3.9', home_page: `https://example.org/${name}`, project_urls: { Source: `https://example.org/${name}/src` }, keywords: 'demo,data', classifiers: ['Programming Language :: Python :: 3'], requires_dist: ['idna>=2'], yanked: false, package_url: `https://pypi.org/project/${name}/` },
  last_serial: 1, releases: Object.fromEntries(versions.map(([v, day, types]) => [v, types.map((t) => file(name, v, t, day))])), urls: [],
  vulnerabilities: name === 'demo-http' ? [{ id: 'PYSEC-2026-1', aliases: ['CVE-2026-71'], summary: null, details: 'A made-up flaw.', fixed_in: ['1.1.0'], link: 'https://osv.dev/vulnerability/PYSEC-2026-1', source: 'osv', withdrawn: null }] : [],
});

const createPypiApi = () => {
  let extra = [];
  const projects = {
    'demo-http': () => doc('demo-http', [['0.9.0', '2025-01-01', ['sdist']], ['1.0.0', '2025-06-01', ['sdist', 'bdist_wheel']], ['1.1.0', '2026-01-01', ['bdist_wheel']], ...extra]),
    'tiny-tool': () => doc('tiny-tool', [['2.0.0', '2026-03-01', ['bdist_wheel']]]),
  };
  const handler = (req) => {
    const m = /^\/pypi\/([^/]+)\/json$/.exec(req.path);
    const make = m && projects[m[1].toLowerCase()];
    return make ? { json: make() } : { status: 404, json: { message: 'Not Found' } };
  };
  return { handler, advance: () => { extra = [['1.2.0', '2026-12-27', ['sdist', 'bdist_wheel']]]; } };
};

module.exports = { createPypiApi, ORIGIN };
