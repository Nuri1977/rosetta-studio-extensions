'use strict';
// Recorded Hugging Face Hub answers for the tests, written by hand in the
// shape of the Hub API documentation (huggingface.co/docs/hub/api); NOT
// captured from the real service. Every name and count in it is made up.
//
// /api/models, /api/datasets and /api/spaces take author, search, limit,
// sort, direction and expand (repeated, the fields to give), answer with a
// list and put the next page in a Link header with a cursor. A bad token is
// a 401 { error }.

const ORIGIN = 'https://huggingface.co';

const createHubApi = () => {
  const repos = { models: { acme: 130, beta: 3 }, datasets: { acme: 4, beta: 0 }, spaces: { acme: 2, beta: 1 } };
  const handler = (req) => {
    if (req.headers.authorization && req.headers.authorization !== 'Bearer hf_good') return { status: 401, json: { error: 'Invalid credentials in Authorization header' } };
    const kind = req.path.replace('/api/', '');
    if (!repos[kind]) return { status: 404, json: { error: 'Not found' } };
    const author = req.query.get('author');
    const expand = req.query.getAll('expand');
    if (req.query.get('limit') !== '1' && !expand.includes('lastModified')) return { status: 400, json: { error: 'test expects expand' } };
    const n = repos[kind][author] || 0;
    const limit = Number(req.query.get('limit')); const cursor = Number(req.query.get('cursor') || 0);
    const search = req.query.get('search');
    const all = Array.from({ length: n }, (_, i) => `${author}/${kind.slice(0, -1)}-${i}`).filter((id) => !search || id.includes(search));
    const page = all.slice(cursor, cursor + limit).map((id, k) => {
      const i = cursor + k;
      const r = { _id: `64${String(i).padStart(22, '0')}`, id, author, sha: 'a'.repeat(40), lastModified: '2026-12-01T10:00:00.000Z', createdAt: '2025-06-01T10:00:00.000Z', private: false, likes: i, trendingScore: 0, tags: ['transformers', 'license:apache-2.0'] };
      if (kind === 'models') Object.assign(r, { downloads: i * 10, gated: i % 2 ? 'auto' : false, disabled: false, library_name: 'transformers', pipeline_tag: 'text-generation' });
      if (kind === 'datasets') Object.assign(r, { downloads: 5, gated: false, disabled: false, description: 'A dataset', paperswithcode_id: null });
      if (kind === 'spaces') Object.assign(r, { sdk: 'gradio', subdomain: id.replace('/', '-') });
      return r;
    });
    const headers = cursor + limit < all.length ? { link: `<${ORIGIN}${req.path}?${new URLSearchParams([...req.query].filter(([k]) => k !== 'cursor'))}&cursor=${cursor + limit}>; rel="next"` } : {};
    return { json: page, headers };
  };
  return { handler, advance: () => { repos.models.beta += 1; } };
};

module.exports = { createHubApi, ORIGIN };
