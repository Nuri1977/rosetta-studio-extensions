'use strict';
// End to end against recorded DocuSeal answers (tests/recorded/docusealApi.js,
// sample data written by hand in the shape of DocuSeal's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// submission and a second sync, against a server run on its own address.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDocusealApi, ORIGIN } = require('./recorded/docusealApi');
const connector = require('../main');

const api = createDocusealApi();

runRecordedApiSuite({
  name: 'DocuSeal',
  type: 'source-docuseal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_key: ` ${api.key} ` },
  badConfig: { url: `${ORIGIN}/api`, api_key: 'wrong' },
  badMessage: /DocuSeal refused the API key/,
  streams: ['templates', 'submissions', 'submitters'],
  first: { templates: 2, submissions: 3, submitters: 3 },
  second: { templates: 2, submissions: 4, submitters: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id::INTEGER AS id, status, template_name FROM raw.submissions ORDER BY id');
    assert.deepEqual(rows.map((r) => [r.id, r.status, r.template_name]), [[51, 'completed', 'NDA'], [52, 'pending', 'NDA'], [53, 'pending', 'Offer letter'], [54, 'completed', 'Offer letter']]);
    const [t] = await warehouse('SELECT folder_name, author_email FROM raw.templates WHERE id = 1');
    assert.deepEqual(t, { folder_name: 'Legal', author_email: 'ana@example.com' });
  },
});
