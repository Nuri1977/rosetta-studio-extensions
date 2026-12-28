'use strict';
// Recorded New York Times APIs for the tests, written by hand in the shape of
// their documentation (developer.nytimes.com); NOT captured from the real
// APIs. Every value in it is made up.
//
// The key goes in the api-key query parameter. Article Search takes q,
// begin_date and end_date (YYYYMMDD, both days included), sort and page (0 to
// 100, ten articles a page) and answers { status, response: { docs, meta } }
// with pub_date like 2026-12-20T10:00:00+0000. Top Stories and Most Popular
// answer { status, results }; Books overview answers { results: {
// published_date, lists: [{ list_id, list_name, books }] } }. A bad key
// answers 401 { fault: { faultstring } }.

const ORIGIN = 'https://api.nytimes.com';
const KEY = 'nyt0123456789abcdefABCDEF012345';

const createNytApi = () => {
  let more = false;
  let calls = 0;
  const doc = (d, h) => ({ _id: `nyt://article/${d}-${h}`, uri: `nyt://article/${d}-${h}`, web_url: `https://www.nytimes.com/2026/12/${d}/a-${h}.html`, headline: { main: `Story ${d}-${h}`, kicker: null }, abstract: 'An abstract.', snippet: 'A snippet.', lead_paragraph: 'A lead.', source: 'The New York Times', pub_date: `2026-12-${d}T${String(h).padStart(2, '0')}:00:00+0000`, document_type: 'article', news_desk: 'Climate', section_name: 'Climate', subsection_name: null, type_of_material: 'News', byline: { original: 'By A Writer' }, word_count: 900 + h, keywords: [{ name: 'subject', value: 'Climate', rank: 1 }] });
  const docs = () => [...[20, 21, 22].flatMap((d) => [1, 2, 3, 4].map((h) => doc(d, h))), ...(more ? [doc(23, 5), doc(24, 6)] : [])];
  const story = (s, i) => ({ section: s, subsection: '', title: `${s} story ${i}`, abstract: 'Abstract.', url: `https://www.nytimes.com/${s}/${i}.html`, uri: `nyt://article/${s}-${i}`, byline: 'By A Writer', item_type: 'Article', updated_date: '2026-12-28T05:00:00-05:00', created_date: '2026-12-27T20:00:00-05:00', published_date: '2026-12-27T20:00:00-05:00', material_type_facet: '', kicker: '', des_facet: ['Politics'], org_facet: [], per_facet: [], geo_facet: [], multimedia: [], short_url: '' });
  const handler = (req) => {
    const q = req.query;
    if (q.get('api-key') !== KEY) return { status: 401, json: { fault: { faultstring: 'Invalid ApiKey', detail: { errorcode: 'oauth.v2.InvalidApiKey' } } } };
    calls += 1;
    if (calls === 4) return { status: 429, json: { fault: { faultstring: 'Rate limit quota violation. Quota limit exceeded.', detail: { errorcode: 'policies.ratelimit.QuotaViolation' } } } };
    if (req.path === '/svc/search/v2/articlesearch.json') {
      const b = q.get('begin_date'); const e = q.get('end_date'); const p = Number(q.get('page'));
      if (!/^\d{8}$/.test(b) || !/^\d{8}$/.test(e) || q.get('sort') !== 'oldest' || !(p >= 0 && p <= 100)) return { status: 400, json: { status: 'ERROR', errors: ['Invalid begin_date, end_date, sort or page'] } };
      const all = docs().filter((d) => { const day = d.pub_date.slice(0, 10).replace(/-/g, ''); return day >= b && day <= e && (!q.get('q') || d.news_desk.toLowerCase().includes(q.get('q'))); });
      return { json: { status: 'OK', copyright: 'Copyright (c) The New York Times Company.', response: { docs: all.slice(p * 10, p * 10 + 10), meta: { hits: all.length, offset: p * 10, time: 12 } } } };
    }
    const t = req.path.match(/^\/svc\/topstories\/v2\/([a-z]+)\.json$/);
    if (t) return { json: { status: 'OK', section: t[1], last_updated: '2026-12-28T05:00:00-05:00', num_results: 2, results: [story(t[1], 1), story(t[1], 2)] } };
    const m = req.path.match(/^\/svc\/mostpopular\/v2\/viewed\/(1|7|30)\.json$/);
    if (m) return { json: { status: 'OK', num_results: 2, results: [{ uri: 'nyt://article/x', url: 'https://www.nytimes.com/x.html', id: 100000011, asset_id: 100000011, source: 'New York Times', published_date: '2026-12-27', updated: '2026-12-28 01:02:03', section: 'U.S.', subsection: 'Politics', nytdsection: 'u.s.', adx_keywords: '', byline: 'By A Writer', type: 'Article', title: 'Most read one', abstract: 'Abstract.', des_facet: [], org_facet: [], per_facet: [], geo_facet: [], media: [] }, { uri: 'nyt://article/y', url: 'https://www.nytimes.com/y.html', id: 100000012, asset_id: 100000012, source: 'New York Times', published_date: '2026-12-26', updated: '2026-12-27 01:02:03', section: 'World', subsection: '', nytdsection: 'world', byline: '', type: 'Article', title: 'Most read two', abstract: '', des_facet: [], org_facet: [], per_facet: [], geo_facet: [], media: [] }] } };
    if (req.path === '/svc/books/v3/lists/overview.json') return { json: { status: 'OK', num_results: 3, results: { bestsellers_date: '2026-12-19', published_date: '2027-01-04', lists: [{ list_id: 704, list_name: 'Combined Print and E-Book Fiction', list_name_encoded: 'combined-print-and-e-book-fiction', books: [{ rank: 1, rank_last_week: 2, weeks_on_list: 5, primary_isbn10: '0000000001', primary_isbn13: '9780000000001', title: 'A NOVEL', author: 'An Author', publisher: 'A House', description: 'A story.', price: '0.00', amazon_product_url: 'https://www.amazon.com/x' }, { rank: 2, rank_last_week: 0, weeks_on_list: 1, primary_isbn10: 'None', primary_isbn13: '9780000000002', title: 'ANOTHER', author: 'Someone', publisher: 'B House', description: '', price: '28.99', amazon_product_url: '' }] }, { list_id: 708, list_name: 'Hardcover Nonfiction', list_name_encoded: 'hardcover-nonfiction', books: [{ rank: 1, rank_last_week: 1, weeks_on_list: 20, primary_isbn10: '0000000003', primary_isbn13: '9780000000003', title: 'FACTS', author: 'A Thinker', publisher: 'C House', description: 'True things.', price: '0.00', amazon_product_url: '' }] }] } } };
    return { status: 404, json: { fault: { faultstring: 'Unable to identify proxy for host: default and url' } } };
  };
  return { handler, advance: () => { more = true; } };
};

module.exports = { createNytApi, ORIGIN, KEY };
