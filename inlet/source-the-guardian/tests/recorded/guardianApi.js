'use strict';
// Recorded Guardian Open Platform content API for the tests, written by hand
// in the shape of its documentation (open-platform.theguardian.com/documentation);
// NOT captured from the real API. Every value in it is made up.
//
// Every call takes api-key in the query; a bad key is HTTP 401 { message }.
// Answers wrap everything in { response: { status, ... } }. search takes
// from-date, use-date, order-by, page-size, page, section, q, show-fields and
// show-tags, and gives currentPage and pages for paging.

const ORIGIN = 'https://content.guardianapis.com';
const KEY = 'guardian-test-key';

const createGuardianApi = () => {
  let items = 3;
  let calls = 0;
  const ok = (rest) => ({ json: { response: { status: 'ok', userTier: 'developer', ...rest } } });
  const sections = [['technology', 'Technology'], ['business', 'Business'], ['sport', 'Sport']];
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (q.get('api-key') !== KEY) return { status: 401, json: { message: 'Invalid authentication credentials' } };
    if (calls === 3) return { status: 429, json: { message: 'API rate limit exceeded' } };
    if (req.path === '/sections') return ok({ total: 3, results: sections.map(([id, t]) => ({ id, webTitle: t, webUrl: `https://www.theguardian.com/${id}`, apiUrl: `https://content.guardianapis.com/${id}`, editions: [{ id: `uk/${id}`, webTitle: t, code: 'uk' }, { id: `us/${id}`, webTitle: t, code: 'us' }] })) });
    if (req.path === '/editions') return ok({ total: 2, results: ['uk', 'us'].map((id) => ({ id, path: id, edition: id.toUpperCase(), webTitle: `new guardian ${id.toUpperCase()} front page`, webUrl: `https://www.theguardian.com/${id}`, apiUrl: `https://content.guardianapis.com/${id}` })) });
    if (req.path === '/search') {
      if (q.get('use-date') !== 'last-modified' || q.get('order-by') !== 'oldest') return { status: 400, json: { response: { status: 'error', message: 'bad order' } } };
      const from = q.get('from-date'); const size = Number(q.get('page-size')); const page = Number(q.get('page'));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || size > 200) return { status: 400, json: { response: { status: 'error', message: "Invalid date format for 'from-date'" } } };
      const all = Array.from({ length: items }, (_, k) => {
        const sec = sections[k % 3]; const mod = new Date(Date.UTC(2026, 11, 20 + k, 9)).toISOString().replace('.000', '');
        return { id: `${sec[0]}/2026/dec/${20 + k}/story-${k}`, type: 'article', sectionId: sec[0], sectionName: sec[1], webPublicationDate: mod, webTitle: `Story ${k}`, webUrl: `https://www.theguardian.com/${sec[0]}/story-${k}`, apiUrl: `https://content.guardianapis.com/${sec[0]}/story-${k}`, fields: { headline: `Story ${k}`, trailText: 'A made-up story', byline: 'A Writer', wordcount: String(600 + k), firstPublicationDate: mod, lastModified: mod, shortUrl: `https://www.theguardian.com/p/x${k}`, productionOffice: 'UK', publication: 'The Guardian', lang: 'en' }, tags: [{ id: `${sec[0]}/${sec[0]}`, type: 'keyword' }, { id: 'profile/a-writer', type: 'contributor' }], isHosted: false, pillarId: 'pillar/news', pillarName: 'News' };
      }).filter((r) => r.fields.lastModified.slice(0, 10) >= from).filter((r) => !q.get('section') || q.get('section').split('|').includes(r.sectionId));
      const pageSize = size; const pages = Math.max(1, Math.ceil(all.length / pageSize));
      return ok({ total: all.length, startIndex: (page - 1) * pageSize + 1, pageSize, currentPage: page, pages, orderBy: 'oldest', results: all.slice((page - 1) * pageSize, page * pageSize) });
    }
    return { status: 404, json: { response: { status: 'error', message: 'The requested resource could not be found.' } } };
  };
  return { handler, advance: () => { items = 5; } };
};

module.exports = { createGuardianApi, ORIGIN, KEY };
