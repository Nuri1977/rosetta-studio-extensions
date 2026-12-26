'use strict';
// Recorded Cachet API (v1) for the tests, written by hand in the shape of
// Cachet's API documentation (docs.cachethq.io); NOT captured from a real
// status page. Every name and number in it is made up.
//
// Optional API token in X-Cachet-Token on <page>/api/v1. Lists take page and
// per_page and answer { meta: { pagination: { total, count, per_page,
// current_page, total_pages, links: { next_page, previous_page } } }, data }.
// Times are "YYYY-MM-DD HH:MM:SS". Errors are { errors: [{ status, title,
// detail }] }; one 429.

const ORIGIN = 'https://status.example.com';
const TOKEN = 'recordedCachetToken';

const createCachetApi = () => {
  let calls = 0;
  const lists = {
    components: [{ id: 1, name: 'API', description: 'Public API', link: '', status: 1, status_name: 'Operational', order: 0, group_id: 1, enabled: true, tags: { api: 'API' }, created_at: '2026-01-02 10:00:00', updated_at: '2026-01-02 10:00:00' }, { id: 2, name: 'Website', description: '', link: 'https://example.com', status: 2, status_name: 'Performance Issues', order: 1, group_id: 1, enabled: true, tags: [], created_at: '2026-01-02 10:00:00', updated_at: '2026-01-08 10:00:00' }],
    'components/groups': [{ id: 1, name: 'Core', order: 0, collapsed: 0, visible: 1, created_at: '2026-01-02 10:00:00', updated_at: '2026-01-02 10:00:00' }],
    incidents: [],
    metrics: [{ id: 1, name: 'Response time', suffix: 'ms', description: 'API p95', default_value: 0, calc_type: 1, display_chart: 1, places: 2, default_view: 1, threshold: 5, order: 0, visible: 1, created_at: '2026-01-03 10:00:00', updated_at: '2026-01-03 10:00:00' }],
  };
  const add = (k) => lists.incidents.push({ id: k + 1, component_id: k % 2 ? 1 : 2, name: `Incident ${k}`, status: 4, human_status: 'Fixed', message: 'Resolved.', visible: k % 6 ? 1 : 0, stickied: false, occurred_at: '2026-01-04 10:00:00', scheduled_at: '2026-01-04 10:00:00', created_at: '2026-01-04 10:00:00', updated_at: '2026-01-04 11:00:00', deleted_at: null });
  for (let k = 0; k < 140; k += 1) add(k);
  const handler = (req) => {
    const t = req.headers['x-cachet-token'];
    if (t !== undefined && t !== TOKEN) return { status: 401, json: { errors: [{ id: 'x', status: 401, title: 'Unauthorized', detail: 'You are not authorized to view this content.' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: 429, title: 'Too Many Requests', detail: 'Too many requests.' }] } };
    const name = req.path.replace('/api/v1/', '');
    if (name === 'ping') return { json: { data: 'Pong!' } };
    const list = lists[name];
    if (!list) return { status: 404, json: { errors: [{ status: 404, title: 'Not Found', detail: 'The requested resource could not be found but may be available again in the future.' }] } };
    // hidden incidents only with a token
    const shown = name === 'incidents' && !t ? list.filter((i) => i.visible) : list;
    const size = Number(req.query.get('per_page') || 20);
    const p = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(shown.length / size));
    const data = shown.slice((p - 1) * size, p * size);
    return { json: { meta: { pagination: { total: shown.length, count: data.length, per_page: size, current_page: p, total_pages: pages, links: { next_page: p < pages ? `${ORIGIN}/api/v1/${name}?page=${p + 1}&per_page=${size}` : null, previous_page: p > 1 ? `${ORIGIN}/api/v1/${name}?page=${p - 1}&per_page=${size}` : null } } }, data } };
  };
  return { token: TOKEN, handler, advance: () => add(140) };
};

module.exports = { createCachetApi, ORIGIN };
