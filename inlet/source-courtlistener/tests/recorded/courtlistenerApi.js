'use strict';
// Recorded CourtListener REST API v4 for the tests, written by hand in the
// shape of the documented API (courtlistener.com/help/api/rest/v4: courts,
// dockets, clusters and opinions with their filters, order_by and next
// links, Token sign-in); NOT captured from the real service. The cases in it
// are made up.

const ORIGIN = 'https://www.courtlistener.com';
const P = '/api/rest/v4';

const createCourtlistenerApi = () => {
  const courts = [{ id: 'scotus', full_name: 'Supreme Court of the United States', short_name: 'Supreme Court', citation_string: 'SCOTUS', jurisdiction: 'F', in_use: true, has_opinion_scraper: true, position: 1, url: 'http://supremecourt.gov/', start_date: '1789-09-24', end_date: null, date_modified: '2026-01-04T10:00:00-08:00' }, { id: 'ca9', full_name: 'Court of Appeals for the Ninth Circuit', short_name: 'Ninth Circuit', citation_string: '9th Cir.', jurisdiction: 'F', in_use: true, has_opinion_scraper: true, position: 22, url: 'http://www.ca9.uscourts.gov/', start_date: '1891-03-03', end_date: null, date_modified: '2026-01-04T10:00:00-08:00' }];
  const dockets = [{ id: 7001, court: 'https://www.courtlistener.com/api/rest/v4/courts/scotus/', case_name: 'Example v. Sample', case_name_short: 'Example', docket_number: '25-101', date_filed: '2025-10-01', date_terminated: null, date_argued: '2026-12-02', nature_of_suit: '', cause: '', assigned_to_str: '', pacer_case_id: null, absolute_url: '/docket/7001/example-v-sample/', date_created: '2025-10-02T09:00:00-07:00', date_modified: '2026-12-15T12:00:00-08:00' }, { id: 7002, court: 'https://www.courtlistener.com/api/rest/v4/courts/scotus/', case_name: 'Doe v. Roe', case_name_short: 'Doe', docket_number: '25-202', date_filed: '2025-11-03', date_terminated: null, date_argued: null, nature_of_suit: '', cause: '', assigned_to_str: '', pacer_case_id: null, absolute_url: '/docket/7002/doe-v-roe/', date_created: '2025-11-04T09:00:00-08:00', date_modified: '2026-12-20T12:00:00-08:00' }, { id: 7003, court: 'https://www.courtlistener.com/api/rest/v4/courts/scotus/', case_name: 'Old v. Case', case_name_short: 'Old', docket_number: '20-1', date_filed: '2020-01-01', date_terminated: '2021-01-01', date_argued: null, nature_of_suit: '', cause: '', assigned_to_str: '', pacer_case_id: null, absolute_url: '/docket/7003/old-v-case/', date_created: '2020-01-02T09:00:00-08:00', date_modified: '2026-10-01T12:00:00-07:00' }];
  const clusters = [{ id: 9001, docket_id: 7001, case_name: 'Example v. Sample', case_name_full: 'Example, Petitioner v. Sample', date_filed: '2026-12-15', judges: 'Roberts', precedential_status: 'Published', citation_count: 0, citations: [], slug: 'example-v-sample', absolute_url: '/opinion/9001/example-v-sample/', date_created: '2026-12-15T12:00:00-08:00', date_modified: '2026-12-16T12:00:00-08:00' }];
  const opinions = [{ id: 11001, cluster_id: 9001, type: '020lead', author_id: 1, author_str: 'Roberts', per_curiam: false, joined_by_str: '', page_count: 12, download_url: 'https://www.supremecourt.gov/opinions/25pdf/25-101.pdf', local_path: 'pdf/2026/12/15/example_v_sample.pdf', sha1: 'a'.repeat(40), date_created: '2026-12-15T12:00:00-08:00', date_modified: '2026-12-16T12:00:00-08:00' }];
  const page = (req, list) => {
    const n = Number(req.query.get('page') || 1); const size = 2;
    const next = list.length > n * size ? `${ORIGIN}${req.path}?${new URLSearchParams([...req.query.entries()].filter(([k]) => k !== 'page').concat([['page', String(n + 1)]]))}` : null;
    return { json: { count: list.length, next, previous: null, results: list.slice((n - 1) * size, n * size) } };
  };
  const changed = (req, list, court) => {
    if (req.query.get('order_by') !== 'date_modified') return { status: 400, json: { detail: 'order_by must be given' } };
    const since = Date.parse(req.query.get('date_modified__gte') || '1970-01-01');
    return page(req, list.filter((x) => court(x) === req.query.get(Object.keys(Object.fromEntries(req.query)).find((k) => k.endsWith('court'))) && Date.parse(x.date_modified) >= since).sort((a, b) => Date.parse(a.date_modified) - Date.parse(b.date_modified)));
  };
  const docketCourt = (id) => (dockets.find((d) => d.id === id) || {}).court.split('/').at(-2);
  const handler = (req) => {
    if (req.headers.authorization !== 'Token test-token') return { status: 401, json: { detail: 'Invalid token.' } };
    const op = req.path.slice(P.length);
    if (op === '/courts/') { const id = req.query.get('id'); return page(req, id ? courts.filter((c) => c.id === id) : courts); }
    if (op === '/dockets/') return changed(req, dockets, (d) => d.court.split('/').at(-2));
    if (op === '/clusters/') return changed(req, clusters, (c) => docketCourt(c.docket_id));
    if (op === '/opinions/') return changed(req, opinions, (o) => docketCourt((clusters.find((c) => c.id === o.cluster_id) || {}).docket_id));
    return { status: 404, json: { detail: 'Not found.' } };
  };
  return { handler, advance: () => { dockets[1].date_modified = '2026-12-23T09:00:00-08:00'; dockets[1].date_argued = '2027-01-12'; } };
};

module.exports = { createCourtlistenerApi, ORIGIN };
