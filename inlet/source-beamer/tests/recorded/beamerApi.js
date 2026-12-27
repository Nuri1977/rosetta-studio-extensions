'use strict';
// Recorded Beamer answers for the tests, written by hand in the shape of
// Beamer's API documentation (getbeamer.com/api); NOT captured from a real
// account. Every name in it is made up.
//
// The key goes in the Beamer-Api-Key header. Posts, requests and nps answer
// bare lists and page with page (from 1) and maxResults; nps takes dateFrom
// (kept, inclusive). Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.getbeamer.com';
const KEY = 'beamer_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const D = 24 * 3600000;
const iso = (t) => new Date(t).toISOString();

const createBeamerApi = () => {
  let calls = 0;
  const tr = (k, what) => [{ title: `${what} ${k}`, content: `About ${what.toLowerCase()} ${k}`, contentHtml: `<p>${what} ${k}</p>`, language: 'EN', category: 'new', linkUrl: null, linkText: null, images: [], postUrl: `https://app.getbeamer.com/acme/en/${what.toLowerCase()}-${k}`, permalink: `https://acme.getbeamer.com/feature-requests/${k}` }, { title: `${what} ${k} (es)`, content: 'Hola', language: 'ES' }];
  const posts = [];
  for (let k = 1; k <= 120; k += 1) posts.push({ id: k, date: iso(T0 - k * D), dueDate: null, published: true, pinned: k === 1, showInWidget: true, showInStandalone: true, category: k % 2 ? 'new' : 'improvement', boostedAnnouncement: null, translations: tr(k, 'Post'), filter: null, filterUrl: null, autoOpen: false, editionDate: iso(T0 - k * D), feedbackEnabled: true, reactionsEnabled: true, views: 100 + k, uniqueViews: 80 + k, clicks: k, feedbacks: 1, positiveReactions: 3, neutralReactions: 1, negativeReactions: 0 });
  const requests = [];
  for (let k = 1; k <= 30; k += 1) requests.push({ id: 500 + k, date: iso(T0 - k * D), visible: true, category: 'Integrations', status: k % 3 ? 'under_review' : 'planned', translations: tr(k, 'Request'), votesCount: k, commentsCount: 2, notes: null, filters: null, internalUserEmail: null, userId: `u${k}`, userEmail: `user${k}@co.example`, userFirstname: 'Ana', userLastname: 'Diaz', userCustomAttributes: {} });
  const nps = [];
  for (let k = 1; k <= 70; k += 1) nps.push({ id: 900 + k, date: iso(T0 + k * 3600000), score: k % 11, feedback: k % 2 ? 'Nice' : '', userId: `u${k}`, userEmail: `user${k}@co.example`, userFirstName: 'Ana', userLastName: 'Diaz', refUrl: 'https://app.co.example/', userCustomAttributes: {} });
  const page = (rows, q) => {
    const per = Number(q.get('maxResults') || 10);
    const n = Number(q.get('page') || 1);
    return { json: rows.slice((n - 1) * per, n * per) };
  };
  const handler = (req) => {
    if (req.headers['beamer-api-key'] !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v0/ping') return { json: { name: 'Acme' } };
    if (req.path === '/v0/posts') return page(posts, req.query);
    if (req.path === '/v0/requests') return page(requests, req.query);
    if (req.path === '/v0/nps') {
      const from = req.query.get('dateFrom');
      if (from && Number.isNaN(Date.parse(from))) return { status: 400, json: { message: 'Bad dateFrom' } };
      return page(nps.filter((r) => !from || r.date >= new Date(from).toISOString()), req.query);
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    nps.push({ id: 999, date: iso(T0 + 100 * 3600000), score: 10, feedback: 'Great', userId: 'u1', userEmail: 'user1@co.example', userFirstName: 'Ana', userLastName: 'Diaz', refUrl: null });
    posts[0].views = 999;
    requests.push({ id: 600, date: iso(T0), visible: true, category: 'API', status: 'open', translations: tr(31, 'Request'), votesCount: 0, commentsCount: 0, userId: 'u9', userEmail: 'user9@co.example', userFirstname: 'Bo', userLastname: 'Kim' });
  };
  return { key: KEY, handler, advance };
};

module.exports = { createBeamerApi, ORIGIN };
