'use strict';
// End to end against recorded Gutendex answers (tests/recorded/gutendexApi.js,
// sample data written by hand in the shape of the Gutendex documentation,
// not captured from the real service): check, discover, a first sync of the
// French books of a topic with their authors, translators and subjects into
// a DuckDB warehouse (paging by the next link), then new books and a second
// sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGutendexApi, ORIGIN } = require('./recorded/gutendexApi');
const connector = require('../main');

const api = createGutendexApi();
// odd ids are French; every fourth book has two authors, every fifth a translator
const count = (n) => Math.ceil(n / 2);
const odd = (n) => Array.from({ length: n }, (_, k) => k + 1).filter((i) => i % 2);
const authors = (n) => odd(n).length; // odd ids are never a multiple of 4
const translators = (n) => odd(n).filter((i) => i % 5 === 0).length;

runRecordedApiSuite({
  name: 'Gutendex',
  type: 'source-gutendex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { languages: 'FR', topic: 'fiction' },
  badConfig: { languages: 'french' },
  badMessage: /two-letter codes/,
  streams: ['books', 'book_authors', 'book_translators', 'book_subjects'],
  first: { books: count(70), book_authors: authors(70), book_translators: translators(70), book_subjects: 2 * count(70) },
  second: { books: count(76), book_authors: authors(76), book_translators: translators(76), book_subjects: 2 * count(76) },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('page') === '2' && r.query.get('languages') === 'fr' && r.query.get('topic') === 'fiction'), 'follows the next link with the filters');
    const [b] = await warehouse('SELECT title, authors, epub_url, text_url, download_count FROM raw.books WHERE id = 5');
    assert.equal(b.title, 'Sample Book 5');
    assert.deepEqual(JSON.parse(b.authors), ['Author, Sample 5']);
    assert.equal(b.text_url, 'https://www.gutenberg.org/ebooks/5.txt.utf-8');
    assert.equal(Number(b.download_count), 995);
    const [t] = await warehouse('SELECT name, birth_year FROM raw.book_translators WHERE book_id = 5');
    assert.deepEqual([t.name, Number(t.birth_year)], ['Translator, Sample', 1850]);
  },
});
