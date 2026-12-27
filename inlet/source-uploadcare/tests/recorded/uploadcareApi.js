'use strict';
// Recorded Uploadcare REST API (v0.7) for the tests, written by hand in the
// shape of Uploadcare's API documentation (uploadcare.com/api-refs/rest-api);
// NOT captured from a real account. Every name and ID in it is made up.
//
// Uploadcare.Simple public:secret in Authorization. Files and groups page with
// a next link. Errors are { detail }.

const ORIGIN = 'https://api.uploadcare.com';
const PUB = 'pub_recorded';
const SEC = 'sec_recorded';

const createUploadcareApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000000Z`;
  const file = (k) => ({ uuid: `00000000-0000-4000-8000-${String(k).padStart(12, '0')}`, original_filename: `photo-${k}.jpg`, mime_type: 'image/jpeg', size: 1000 * k, is_image: true, is_ready: true, url: `https://api.uploadcare.com/files/${k}/`, original_file_url: `https://ucarecdn.com/${k}/photo-${k}.jpg`, datetime_uploaded: t(1 + (k % 25)), datetime_stored: k % 5 ? t(1 + (k % 25)) : null, datetime_removed: null, metadata: { k: String(k) }, appdata: null, content_info: { mime: { mime: 'image/jpeg' }, image: { width: 640, height: 480 } } });
  const files = Array.from({ length: 101 }, (_, k) => file(k + 1));
  const groups = [{ id: 'aaaa~2', files_count: 2, cdn_url: 'https://ucarecdn.com/aaaa~2/', url: 'https://api.uploadcare.com/groups/aaaa~2/', datetime_created: t(3), datetime_stored: t(3) }];
  const project = { name: 'Recorded site', pub_key: PUB, autostore_enabled: true, collaborators: [{ email: 'owner@example.com', name: 'Owner' }, { email: 'dev@example.com', name: 'Dev' }] };
  const hooks = [{ id: 11, project: 5, created: t(2), updated: t(2), event: 'file.uploaded', target_url: 'https://example.com/hook', is_active: true, version: '0.7' }];
  const page = (list, req, path) => {
    const lim = Number(req.query.get('limit') || 100); const from = Number(req.query.get('from_i') || 0);
    const next = from + lim < list.length ? `${ORIGIN}${path}?limit=${lim}&ordering=x&from_i=${from + lim}` : null;
    return { next, previous: null, total: list.length, per_page: lim, results: list.slice(from, from + lim) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Uploadcare.Simple ${PUB}:${SEC}`) return { status: 401, json: { detail: 'Incorrect authentication credentials.' } };
    if (!String(req.headers.accept).includes('vnd.uploadcare-v0.7+json')) return { status: 406, json: { detail: 'Accept header required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/project/') return { json: project };
    if (req.path === '/files/') return { json: page(files, req, '/files/') };
    if (req.path === '/groups/') return { json: page(groups, req, '/groups/') };
    if (req.path === '/webhooks/') return { json: hooks };
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { files.push(file(102)); groups.push({ ...groups[0], id: 'bbbb~3', files_count: 3 }); };
  return { handler, pub: PUB, sec: SEC, advance };
};

module.exports = { createUploadcareApi, ORIGIN };
