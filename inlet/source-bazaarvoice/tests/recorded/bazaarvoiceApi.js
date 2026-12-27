'use strict';
// Recorded Bazaarvoice answers for the tests, written by hand in the shape of
// the Conversations API 5.4 documentation (developers.bazaarvoice.com); NOT
// captured from a real client. Every name in it is made up.
//
// The passkey and apiversion go in the query. Lists answer { Limit, Offset,
// TotalResults, Results, Includes, HasErrors, Errors } and page with Limit (to
// 100) and Offset; Filter=LastModificationTime:gte:<unix> and
// Sort=LastModificationTime:asc are kept. A wrong passkey is an HTTP 200 with
// HasErrors; one 429 on the way.

const ORIGIN = 'https://api.bazaarvoice.com';
const KEY = 'bv_recorded_passkey';
const T0 = Date.UTC(2026, 2, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');
const fb = (k) => ({ TotalFeedbackCount: k % 5, TotalPositiveFeedbackCount: k % 4, TotalNegativeFeedbackCount: k % 5 - (k % 4) > 0 ? k % 5 - (k % 4) : 0 });

const createBazaarvoiceApi = () => {
  let calls = 0;
  const review = (k, t) => ({ Id: `${10000 + k}`, ProductId: `sku-${1 + (k % 15)}`, AuthorId: `a${k}`, UserNickname: `shopper${k}`, UserLocation: 'Austin, TX', Title: `Review ${k}`, ReviewText: 'Works as described.', Rating: 1 + (k % 5), RatingRange: 5, IsRecommended: k % 5 > 1, IsFeatured: false, IsSyndicated: false, ModerationStatus: 'APPROVED', ContentLocale: 'en_US', CampaignId: null, SourceClient: 'acme', ...fb(k), TotalCommentCount: 0, SecondaryRatings: { Quality: { Value: 4, ValueRange: 5 } }, ContextDataValues: {}, Badges: {}, Photos: [], SubmissionTime: iso(t), LastModeratedTime: iso(t + H), LastModificationTime: iso(t + H) });
  const reviews = [];
  for (let k = 1; k <= 230; k += 1) reviews.push(review(k, T0 + k * H));
  const questions = [];
  for (let k = 1; k <= 40; k += 1) questions.push({ Id: `${20000 + k}`, ProductId: `sku-${1 + (k % 15)}`, AuthorId: `q${k}`, UserNickname: `asker${k}`, QuestionSummary: `Does it fit ${k}?`, QuestionDetails: null, TotalAnswerCount: 1, IsFeatured: false, ModerationStatus: 'APPROVED', ContentLocale: 'en_US', ...fb(k), SubmissionTime: iso(T0 + k * 2 * H), LastModeratedTime: iso(T0 + k * 2 * H), LastModificationTime: iso(T0 + k * 2 * H) });
  const answer = (k) => ({ Id: `${30000 + k}`, QuestionId: `${20000 + 1 + (k % 40)}`, AuthorId: `b${k}`, UserNickname: k % 6 ? `helper${k}` : 'Acme', AnswerText: 'Yes, it does.', IsBrandAnswer: k % 6 === 0, ModerationStatus: 'APPROVED', ContentLocale: 'en_US', ...fb(k), SubmissionTime: iso(T0 + k * 3 * H), LastModeratedTime: iso(T0 + k * 3 * H), LastModificationTime: iso(T0 + k * 3 * H) });
  const answers = [];
  for (let k = 1; k <= 60; k += 1) answers.push(answer(k));
  const products = [];
  for (let k = 1; k <= 15; k += 1) products.push({ Id: `sku-${k}`, Name: `Kettle ${k}`, Description: 'A kettle', Brand: { Id: 'acme', Name: 'Acme' }, CategoryId: 'kitchen', ProductPageUrl: `https://shop.example/p/${k}`, ImageUrl: null, Active: true, Disabled: false, TotalReviewCount: 15, ReviewStatistics: { AverageOverallRating: 4.2, TotalReviewCount: 15 }, ModelNumbers: [`K${k}`], EANs: [], UPCs: [] });
  const list = (rows, q) => {
    const limit = Math.min(Number(q.get('Limit') || 10), 100);
    const offset = Number(q.get('Offset') || 0);
    let kept = rows;
    const f = q.get('Filter');
    if (f) {
      const m = f.match(/^LastModificationTime:gte:(\d+)$/);
      if (!m) return { json: { HasErrors: true, Errors: [{ Message: `Invalid filter ${f}`, Code: 'ERROR_PARAM_INVALID_FILTER_ATTRIBUTE' }], Results: [] } };
      kept = rows.filter((r) => Date.parse(r.LastModificationTime) >= Number(m[1]) * 1000);
    }
    if (q.get('Sort') === 'LastModificationTime:asc') kept = [...kept].sort((a, b) => Date.parse(a.LastModificationTime) - Date.parse(b.LastModificationTime));
    return { json: { Limit: limit, Offset: offset, TotalResults: kept.length, Locale: 'en_US', Results: kept.slice(offset, offset + limit), Includes: {}, HasErrors: false, Errors: [] } };
  };
  const handler = (req) => {
    if (req.query.get('passkey') !== KEY) return { json: { Limit: 0, Offset: 0, TotalResults: 0, Results: [], Includes: {}, HasErrors: true, Errors: [{ Message: 'The passkey provided is invalid', Code: 'ERROR_ACCESS_DENIED' }] } };
    if (req.query.get('apiversion') !== '5.4') return { json: { HasErrors: true, Errors: [{ Message: 'Unsupported API version', Code: 'ERROR_UNSUPPORTED' }], Results: [] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const rows = { '/data/reviews.json': reviews, '/data/questions.json': questions, '/data/answers.json': answers, '/data/products.json': products }[req.path];
    return rows ? list(rows, req.query) : { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    reviews[4].TotalFeedbackCount = 9;
    reviews[4].LastModificationTime = iso(T0 + 500 * H);
    answers.push(answer(61));
  };
  return { key: KEY, handler, advance };
};

module.exports = { createBazaarvoiceApi, ORIGIN };
