'use strict';
// Recorded Stamped API for the tests, written by hand in the shape of
// Stamped's API documentation (developers.stamped.io); NOT captured from a
// real account. Every name in it is made up.
//
// Basic sign-in with the public key as user and the private key as
// password, on stamped.io/api/v2/<store hash>. /dashboard/reviews and
// /dashboard/questions take page and limit and answer { results, total,
// page }, each result holding a review (or question) object.

const ORIGIN = 'https://stamped.io';
const STORE = '81234';
const PUB = 'pubkey-recorded';
const PRIV = 'key-recorded-private';
const AUTH = `Basic ${Buffer.from(`${PUB}:${PRIV}`).toString('base64')}`;
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createStampedApi = () => {
  let calls = 0;
  const reviews = [];
  const addReview = (k) => reviews.push({ review: { id: 70000 + k, productId: String(500 + (k % 6)), productName: `Mug ${k % 6}`, productSKU: `MUG-${k % 6}`, author: `Buyer ${k}`, location: 'Oslo, NO', rating: 1 + (k % 5), title: `Review ${k}`, body: `Nice mug ${k}`, reviewState: k % 9 === 0 ? 0 : 1, reviewVerifiedType: 2, votesUp: k % 4, votesDown: 0, reply: k % 10 ? null : 'Thanks!', tags: [], dateCreated: iso(T0 + k * 3600000), dateReplied: k % 10 ? null : iso(T0 + k * 3600000 + 600000) } });
  for (let k = 0; k < 215; k += 1) addReview(k);
  const questions = Array.from({ length: 12 }, (_, k) => ({ question: { id: 9000 + k, productId: String(500 + (k % 6)), productName: `Mug ${k % 6}`, author: `Asker ${k}`, body: `Is mug ${k} dishwasher safe?`, reply: k % 2 ? 'Yes' : null, questionState: 1, dateCreated: iso(T0 + k * 86400000), dateReplied: k % 2 ? iso(T0 + k * 86400000 + 3600000) : null } }));
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const base = `/api/v2/${STORE}/dashboard/`;
    if (!req.path.startsWith(base)) return { status: 404, json: { message: 'Store not found' } };
    const all = { reviews, questions }[req.path.slice(base.length)];
    if (!all) return { status: 404, json: { message: 'Not found' } };
    const limit = Math.min(Number(req.query.get('limit') || 20), 100);
    const page = Number(req.query.get('page') || 1);
    const sorted = [...all].reverse();
    return { json: { results: sorted.slice((page - 1) * limit, page * limit), total: all.length, page } };
  };
  return { store: STORE, pub: PUB, priv: PRIV, handler, advance: () => { addReview(215); reviews[4].review.reply = 'We are sorry to hear that'; } };
};

module.exports = { createStampedApi, ORIGIN };
