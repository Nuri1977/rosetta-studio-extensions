'use strict';
// Recorded Gutendex answers for the tests, written by hand in the shape of
// the Gutendex documentation (gutendex.com); NOT captured from the real
// service. Every book in it is made up.
//
// /books/ is { count, next, previous, results: [...] }, 32 books a page;
// next is a full link to the next page, or null. Filters: languages (codes
// separated by commas), topic, search, copyright, sort. A bad parameter value
// is a 400 { detail }.

const ORIGIN = 'https://gutendex.com';

const createGutendexApi = () => {
  let n = 70;
  const book = (i) => ({
    id: i,
    title: `Sample Book ${i}`,
    authors: i % 4 ? [{ name: `Author, Sample ${i % 7}`, birth_year: 1800 + (i % 7), death_year: 1870 + (i % 7) }] : [{ name: 'Author, First', birth_year: 1810, death_year: null }, { name: 'Author, Second', birth_year: null, death_year: null }],
    translators: i % 5 ? [] : [{ name: 'Translator, Sample', birth_year: 1850, death_year: 1920 }],
    subjects: [`Sample subject ${i % 3}`, 'Fiction'],
    bookshelves: ['Category: Novels'],
    languages: [i % 2 ? 'fr' : 'en'],
    copyright: false,
    media_type: 'Text',
    formats: { 'application/epub+zip': `https://www.gutenberg.org/ebooks/${i}.epub3.images`, 'text/plain; charset=utf-8': `https://www.gutenberg.org/ebooks/${i}.txt.utf-8`, 'image/jpeg': `https://www.gutenberg.org/cache/epub/${i}/pg${i}.cover.medium.jpg` },
    download_count: 1000 - i,
  });
  const handler = (req) => {
    if (req.path !== '/books/' && req.path !== '/books') return { status: 404, json: { detail: 'Not found.' } };
    const langs = (req.query.get('languages') || '').split(',').filter(Boolean);
    if (langs.some((l) => !/^[a-z]{2}$/.test(l))) return { status: 400, json: { detail: 'Bad language code.' } };
    let list = Array.from({ length: n }, (_, k) => book(k + 1));
    if (langs.length) list = list.filter((b) => b.languages.some((l) => langs.includes(l)));
    const topic = (req.query.get('topic') || '').toLowerCase();
    if (topic) list = list.filter((b) => [...b.subjects, ...b.bookshelves].some((s) => s.toLowerCase().includes(topic)));
    const page = Number(req.query.get('page') || 1);
    const rest = new URLSearchParams(req.query); rest.delete('page');
    const next = page * 32 < list.length ? `${ORIGIN}/books/?page=${page + 1}&${rest}` : null;
    return { json: { count: list.length, next, previous: page > 1 ? `${ORIGIN}/books/?page=${page - 1}` : null, results: list.slice((page - 1) * 32, page * 32) } };
  };
  const advance = () => { n += 6; };
  return { handler, advance };
};

module.exports = { createGutendexApi, ORIGIN };
