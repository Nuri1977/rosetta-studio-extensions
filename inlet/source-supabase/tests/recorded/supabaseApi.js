'use strict';
// Recorded Supabase Management API for the tests, written by hand in the
// shape of Supabase's Management API reference (supabase.com/docs/reference/api);
// NOT captured from a real account. Every name in it is made up.
//
// Personal access token (Authorization: Bearer sbp_...) on
// https://api.supabase.com/v1. Every list is a plain array. Errors are
// { message }; one 429.

const ORIGIN = 'https://api.supabase.com';
const KEY = 'sbp_recorded_token';

const createSupabaseApi = () => {
  let calls = 0;
  const orgs = [{ id: 'acme-tea', name: 'Acme Tea' }];
  const projects = [{ id: 'abcdefghijklmnopqrst', ref: 'abcdefghijklmnopqrst', organization_id: 'acme-tea', name: 'shop', region: 'eu-central-1', status: 'ACTIVE_HEALTHY', created_at: '2026-01-02T10:00:00.000Z', database: { host: 'db.abcdefghijklmnopqrst.supabase.co', version: '15.8.1.040', postgres_engine: '15', release_channel: 'ga' } }, { id: 'zyxwvutsrqponmlkjihg', ref: 'zyxwvutsrqponmlkjihg', organization_id: 'acme-tea', name: 'old', region: 'us-east-1', status: 'INACTIVE', created_at: '2025-03-02T10:00:00.000Z', database: { host: 'db.zyxwvutsrqponmlkjihg.supabase.co', version: '15.1.0.117' } }];
  const functions = { abcdefghijklmnopqrst: [{ id: '5f0a2d1e-0000-4000-8000-000000000001', slug: 'send-receipt', name: 'send-receipt', status: 'ACTIVE', version: 4, verify_jwt: true, created_at: 1767348000000, updated_at: 1769940000000 }], zyxwvutsrqponmlkjihg: [] };
  const buckets = { abcdefghijklmnopqrst: [{ id: 'avatars', name: 'avatars', owner: '', public: true, created_at: '2026-01-03T10:00:00.000Z', updated_at: '2026-01-03T10:00:00.000Z' }] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v1/organizations') return { json: orgs };
    if (req.path === '/v1/projects') return { json: projects };
    let m = req.path.match(/^\/v1\/projects\/([a-z]+)\/functions$/);
    if (m && functions[m[1]]) return { json: functions[m[1]] };
    m = req.path.match(/^\/v1\/projects\/([a-z]+)\/storage\/buckets$/);
    if (m && buckets[m[1]]) return { json: buckets[m[1]] };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => functions.abcdefghijklmnopqrst.push({ id: '5f0a2d1e-0000-4000-8000-000000000002', slug: 'nightly', name: 'nightly', status: 'ACTIVE', version: 1, verify_jwt: false, created_at: 1772000000000, updated_at: 1772000000000 });
  return { key: KEY, handler, advance };
};

module.exports = { createSupabaseApi, ORIGIN };
