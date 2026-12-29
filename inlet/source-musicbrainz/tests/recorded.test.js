'use strict';
// End to end against recorded MusicBrainz answers
// (tests/recorded/musicbrainzApi.js, sample data written by hand in the shape
// of the MusicBrainz web service documentation, not captured from the real
// service): check, discover, a first sync of two artists into a DuckDB
// warehouse (paging, and one slow-down answer on the way), then a new release
// group and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMusicBrainzApi, ORIGIN, A, B } = require('./recorded/musicbrainzApi');
const connector = require('../main');

const api = createMusicBrainzApi();

runRecordedApiSuite({
  name: 'MusicBrainz',
  type: 'source-musicbrainz',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { artist_ids: `${A}, ${B.toUpperCase()}` },
  badConfig: { artist_ids: '1111' },
  badMessage: /artist ID/,
  streams: ['artists', 'release_groups', 'releases', 'recordings'],
  first: { artists: 2, release_groups: 150, releases: 20, recordings: 100 },
  second: { artists: 2, release_groups: 151, releases: 20, recordings: 100 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/ws/2/release-group' && r.query.get('offset') === '100'), 'reads the second page');
    assert.equal(await n(`SELECT count(*) AS n FROM raw.release_groups WHERE artist_id = '${B}'`), 21);
    const [a] = await warehouse(`SELECT name, sort_name, begin_date, ended, area, rating_votes FROM raw.artists WHERE id = '${A}'`);
    assert.deepEqual({ ...a }, { name: 'Sample Waves', sort_name: 'Waves, Sample', begin_date: '1987', ended: false, area: 'United Kingdom', rating_votes: 120n });
    const [r] = await warehouse("SELECT length_ms, isrcs FROM raw.recordings WHERE title = 'Song 7' LIMIT 1");
    assert.equal(r.length_ms, 200007n);
  },
});
