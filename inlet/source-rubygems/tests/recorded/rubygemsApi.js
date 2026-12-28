'use strict';
// Recorded RubyGems.org API for the tests, written by hand in the shape of its
// documentation (guides.rubygems.org/rubygems-org-api/); NOT captured from the
// real API. Every gem, version and count in it is made up.
//
// No key. /api/v1/gems/<name>.json answers the gem document;
// /api/v1/versions/<name>.json a list of versions, newest first. An unknown
// gem is HTTP 404 with the text "This rubygem could not be found."

const ORIGIN = 'https://rubygems.org';

const createRubygemsApi = () => {
  const vers = { widgetry: [['1.0.0', '2025-02-01'], ['1.1.0.rc1', '2025-09-01'], ['1.1.0', '2026-01-10']], tidy: [['0.3.0', '2026-05-05']] };
  const version = (gem, [number, day], i) => ({ authors: 'Ada, Bo', built_at: `${day}T00:00:00.000Z`, created_at: `${day}T08:00:00.000Z`, description: `The ${gem} gem`, downloads_count: 100 * (i + 1), metadata: { changelog_uri: `https://example.org/${gem}/CHANGELOG.md` }, number, summary: `${gem} summary`, platform: 'ruby', rubygems_version: '>= 0', ruby_version: '>= 3.0', prerelease: /rc/.test(number), licenses: ['MIT'], requirements: [], sha: `sha-${gem}-${number}` });
  const gemDoc = (gem) => {
    const list = vers[gem]; const last = list[list.length - 1];
    return { name: gem, downloads: list.length * 1000, version: last[0], version_created_at: `${last[1]}T08:00:00.000Z`, version_downloads: 100, platform: 'ruby', authors: 'Ada, Bo', info: `The ${gem} gem`, licenses: ['MIT'], metadata: {}, yanked: false, sha: `sha-${gem}`, project_uri: `https://rubygems.org/gems/${gem}`, gem_uri: `https://rubygems.org/gems/${gem}-${last[0]}.gem`, homepage_uri: `https://example.org/${gem}`, wiki_uri: null, documentation_uri: null, mailing_list_uri: null, source_code_uri: `https://example.org/${gem}/src`, bug_tracker_uri: null, changelog_uri: null, funding_uri: null,
      dependencies: { development: gem === 'widgetry' ? [{ name: 'rspec', requirements: '~> 3.12' }] : [], runtime: [{ name: 'json', requirements: '>= 2.0, < 3' }] } };
  };
  const handler = (req) => {
    const g = /^\/api\/v1\/gems\/([^/]+)\.json$/.exec(req.path); const v = /^\/api\/v1\/versions\/([^/]+)\.json$/.exec(req.path);
    const gem = (g || v || [])[1];
    if (!gem || !vers[gem]) return { status: 404, text: 'This rubygem could not be found.' };
    return g ? { json: gemDoc(gem) } : { json: vers[gem].map((x, i) => version(gem, x, i)).reverse() };
  };
  return { handler, advance: () => { vers.widgetry.push(['1.2.0', '2026-12-27']); } };
};

module.exports = { createRubygemsApi, ORIGIN };
