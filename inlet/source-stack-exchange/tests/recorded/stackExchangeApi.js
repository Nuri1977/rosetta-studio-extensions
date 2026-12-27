'use strict';
// Recorded Stack Exchange API 2.3 for the tests, written by hand in the shape
// of its documentation (api.stackexchange.com/docs: questions, answers,
// comments, tags, info and the common wrapper); NOT captured from the real
// API. Every post in it is made up.
//
// No sign-in; an optional app key goes in the query. Every answer is the
// wrapper { items, has_more, quota_max, quota_remaining }, paged with page and
// pagesize; fromdate (Unix seconds) with sort=creation narrows posts.

const ORIGIN = 'https://api.stackexchange.com';
const KEY = 'seRecordedKey01((';

const createStackExchangeApi = () => {
  let calls = 0;
  const t = (d, h) => Date.parse(`2026-12-${d}T${String(h).padStart(2, '0')}:00:00Z`) / 1000;
  const owner = (id, name) => ({ account_id: id * 10, reputation: 1200, user_id: id, user_type: 'registered', display_name: name, link: `https://stackoverflow.com/users/${id}` });
  const q = (id, d, h, tags) => ({ tags, owner: owner(id % 3 + 1, `user${id % 3 + 1}`), is_answered: id % 2 === 1, view_count: 40 * id, accepted_answer_id: id % 2 === 1 ? id * 100 : undefined, answer_count: 1, score: id, last_activity_date: t(d, h) + 600, creation_date: t(d, h), question_id: id, content_license: 'CC BY-SA 4.0', link: `https://stackoverflow.com/questions/${id}`, title: `How do I read ${tags[0]} number ${id}?` });
  const questions = [q(1, 20, 10, ['duckdb', 'sql']), q(2, 20, 12, ['dbt']), q(3, 21, 8, ['duckdb'])];
  const a = (id, qid, d, h) => ({ owner: owner(2, 'user2'), is_accepted: id % 200 === 100, score: 2, last_activity_date: t(d, h), creation_date: t(d, h), answer_id: id, question_id: qid, content_license: 'CC BY-SA 4.0' });
  const answers = [a(100, 1, 20, 11), a(300, 3, 21, 9)];
  const c = (id, post, d, h) => ({ owner: owner(3, 'user3'), reply_to_user: id % 2 ? owner(1, 'user1') : undefined, edited: false, score: 0, creation_date: t(d, h), post_id: post, comment_id: id, content_license: 'CC BY-SA 4.0' });
  const comments = [c(5001, 1, 20, 10), c(5002, 100, 20, 13), c(5003, 3, 21, 10)];
  const tags = [{ has_synonyms: true, is_moderator_only: false, is_required: false, count: 2500000, name: 'python' }, { has_synonyms: false, is_moderator_only: false, is_required: false, count: 12000, name: 'duckdb', last_activity_date: t(21, 8) }, { has_synonyms: false, is_moderator_only: false, is_required: false, count: 9000, name: 'dbt' }];
  const info = { total_questions: 24100000, total_unanswered: 7100000, total_accepted: 12000000, total_answers: 36000000, questions_per_minute: 1.6, answers_per_minute: 1.9, total_comments: 88000000, total_votes: 300000000, total_badges: 50000000, badges_per_minute: 4.2, total_users: 29000000, new_active_users: 2, api_revision: '2026.12.20.1', site: { name: 'Stack Overflow', api_site_parameter: 'stackoverflow' } };
  const wrap = (items, req) => {
    const size = Number(req.query.get('pagesize') || 30);
    const p = Number(req.query.get('page') || 1);
    return { json: { items: items.slice((p - 1) * size, p * size), has_more: p * size < items.length, quota_max: 10000, quota_remaining: 9990 } };
  };
  const posts = (items, req) => {
    if (req.query.get('sort') !== 'creation' || req.query.get('order') !== 'asc') return { status: 400, json: { error_id: 400, error_message: 'sort', error_name: 'bad_parameter' } };
    const from = Number(req.query.get('fromdate') || 0);
    const tagged = (req.query.get('tagged') || '').split(';').filter(Boolean);
    return wrap(items.filter((x) => x.creation_date >= from && tagged.every((tg) => (x.tags || []).includes(tg))).sort((x, y) => x.creation_date - y.creation_date), req);
  };
  const handler = (req) => {
    if (req.query.get('key') !== KEY) return { status: 400, json: { error_id: 400, error_message: 'key', error_name: 'bad_parameter' } };
    if (req.query.get('site') !== 'stackoverflow') return { status: 400, json: { error_id: 400, error_message: 'site is required', error_name: 'bad_parameter' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    switch (req.path) {
      case '/2.3/info': return wrap([info], req);
      case '/2.3/questions': return posts(questions, req);
      case '/2.3/answers': return posts(answers, req);
      case '/2.3/comments': return posts(comments, req);
      case '/2.3/tags': return req.query.get('sort') === 'popular' ? wrap(tags, req) : { status: 400, json: { error_id: 400, error_message: 'sort' } };
      default: return { status: 404, json: { error_id: 404, error_message: 'no method found with this name', error_name: 'no_method' } };
    }
  };
  const advance = () => {
    questions.push(q(4, 22, 9, ['dbt', 'sql']));
    answers.push(a(400, 4, 22, 10));
    comments.push(c(5004, 4, 22, 11));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createStackExchangeApi, ORIGIN };
