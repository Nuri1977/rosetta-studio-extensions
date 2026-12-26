'use strict';
// Recorded Upstash Developer API for the tests, written by hand in the shape of
// the Upstash Developer API documentation (upstash.com/docs/devops/developer-api);
// NOT captured from a real account. Every name and number in it is made up.
//
// HTTP basic auth (email : API key) on https://api.upstash.com/v2. Each list is
// a bare array with no paging; creation_time is in seconds. One 429.

const ORIGIN = 'https://api.upstash.com';
const EMAIL = 'owner@example.com';
const KEY = 'recorded_upstash_key';

const createUpstashApi = () => {
  let calls = 0;
  const db = (k) => ({ database_id: `96ad0856-03b1-4ee7-9666-${String(k).padStart(12, '0')}`, database_name: `cache-${k}`, database_type: 'Pay as You Go', region: 'global', port: 6379, creation_time: 1767225600 + k, state: 'active', endpoint: `sample-endpoint-${k}`, rest_token: 'never-stored', password: 'never-stored', tls: true, db_max_clients: 10000, db_max_request_size: 10485760, db_disk_threshold: 107374182400, db_memory_threshold: 3221225472, db_max_commands_per_second: 10000, type: 'paid', budget: 360, primary_region: 'us-east-1', primary_members: ['us-east-1'], all_members: ['us-east-1', 'eu-west-1'], read_regions: ['eu-west-1'], eviction: false, auto_upgrade: false, consistent: false, daily_backup_enabled: k === 1, securityAddons: { ipWhitelisting: false, vpcPeering: false, privateLink: false, tlsMutualAuth: false, encryptionAtRest: false }, prod_pack_enabled: false });
  const lists = {
    '/v2/redis/databases': [db(0), db(1)],
    '/v2/vector/index': [{ id: '0639864f-ece6-429c-8118-86a287b0e808', name: 'docs-index', similarity_function: 'COSINE', dimension_count: 384, embedding_model: 'BGE_SMALL_EN_V1_5', sparse_embedding_model: 'BM25', index_type: 'HYBRID', region: 'us-east-1', type: 'fixed', endpoint: 'sample-vector-endpoint', token: 'never-stored', max_vector_count: 5210000, max_daily_updates: 1000000, max_daily_queries: 1000000, max_monthly_bandwidth: -1, max_writes_per_second: 1000, max_query_per_second: 1000, reserved_price: 60, creation_time: 1767312000 }],
    '/v2/teams': [{ team_id: '95849b27-40d0-4532-8695-d2028847f823', team_name: 'Platform', copy_cc: true }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${EMAIL}:${KEY}`).toString('base64')}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    const list = lists[req.path];
    return list ? { json: list } : { status: 404, text: 'not found' };
  };
  return { email: EMAIL, key: KEY, handler, advance: () => lists['/v2/redis/databases'].push(db(2)) };
};

module.exports = { createUpstashApi, ORIGIN };
