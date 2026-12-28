'use strict';
// End to end against recorded GLEIF answers (tests/recorded/gleifApi.js,
// sample data written by hand in the shape of the GLEIF API v1
// documentation, not captured from the real service): check, discover, a
// first sync of the issued LEI records of two countries, the issuers and the
// legal forms into a DuckDB warehouse (following next links), then new
// records and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGleifApi, ORIGIN } = require('./recorded/gleifApi');
const connector = require('../main');

const api = createGleifApi();
const issued = (n) => n - Math.floor((n + 1) / 3);

runRecordedApiSuite({
  name: 'GLEIF',
  type: 'source-gleif',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { countries: 'mk, al', status: 'ISSUED' },
  badConfig: { countries: 'Macedonia' },
  badMessage: /two-letter codes/,
  streams: ['lei_records', 'lei_issuers', 'entity_legal_forms'],
  first: { lei_records: issued(330) + issued(45), lei_issuers: 12, entity_legal_forms: 250 },
  second: { lei_records: issued(335) + issued(45), lei_issuers: 12, entity_legal_forms: 250 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/lei-records' && r.query.get('filter[entity.legalAddress.country]') === 'MK,AL' && r.query.get('page[number]') === '2' && r.query.get('page[size]') === '200'), 'follows the next link');
    assert.equal(await n("SELECT count(*) AS n FROM raw.lei_records WHERE legal_country = 'RS' OR registration_status <> 'ISSUED'"), 0);
    const [r] = await warehouse("SELECT legal_name, legal_city, legal_address_lines, bic FROM raw.lei_records WHERE registered_as = '7000007' AND legal_country = 'MK'");
    assert.equal(r.legal_name, 'Sample Company MK 7 DOOEL');
    assert.equal(r.legal_city, 'Skopje');
    assert.deepEqual(JSON.parse(r.bic), ['SAMPMK22']);
    assert.equal(await n("SELECT count(*) AS n FROM raw.entity_legal_forms WHERE country_code = 'MK'"), 250);
  },
});
