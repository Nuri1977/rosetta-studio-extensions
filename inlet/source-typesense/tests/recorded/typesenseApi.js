'use strict';
// Recorded Typesense API for the tests, written by hand in the shape of
// Typesense's API reference (typesense.org/docs/latest/api); NOT captured from
// a real server. Every name and ID in it is made up.
//
// X-TYPESENSE-API-KEY header. Every list comes whole: collections as a plain
// array, the others inside { aliases }, { keys }, { stopwords }, { presets }.
// created_at is Unix seconds.

const ORIGIN = 'https://abc.a1.typesense.net';
const KEY = 'typesense_recorded';

const createTypesenseApi = () => {
  let calls = 0;
  const collection = (name, n) => ({ name, num_documents: n, default_sorting_field: '', enable_nested_fields: false, token_separators: [], symbols_to_index: [], fields: [{ name: 'title', type: 'string', facet: false, index: true }], created_at: 1790841600 });
  const collections = [collection('products', 1250), collection('companies', 40)];
  const aliases = [{ name: 'products_live', collection_name: 'products' }];
  const keys = [{ id: 1, description: 'Admin key', value_prefix: 'Hu52', actions: ['*'], collections: ['*'], expires_at: 64723363199 }, { id: 2, description: 'Search-only key', value_prefix: 'sK8e', actions: ['documents:search'], collections: ['products'], expires_at: 64723363199 }];
  const stopwords = [{ id: 'common-words', locale: 'en', stopwords: ['the', 'a', 'of'] }];
  const presets = [{ name: 'listing', value: { searches: [{ collection: 'products', q: '*', sort_by: 'popularity:desc' }] } }];
  const handler = (req) => {
    if (req.headers['x-typesense-api-key'] !== KEY) return { status: 401, json: { message: 'Forbidden - a valid `x-typesense-api-key` header must be sent.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'Not Ready or Lagging' } };
    if (req.path === '/collections') return { json: collections };
    if (req.path === '/aliases') return { json: { aliases } };
    if (req.path === '/keys') return { json: { keys } };
    if (req.path === '/stopwords') return { json: { stopwords } };
    if (req.path === '/presets') return { json: { presets } };
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { collections.push(collection('products_v2', 1300)); aliases[0].collection_name = 'products_v2'; };
  return { handler, key: KEY, advance };
};

module.exports = { createTypesenseApi, ORIGIN };
