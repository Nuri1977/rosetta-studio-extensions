'use strict';
// Recorded MediaWiki Action API for the tests, written by hand in the shape of
// the API's documentation (mediawiki.org/wiki/API:Main_page and each list
// module's page); NOT captured from a real wiki. Every page and user in it is
// made up.
//
// /w/api.php?action=query&format=json&formatversion=2; lists answer under
// query.<list> and continue with { continue: { <prefix>continue, continue } }.
// A Bearer access token is checked when one is sent; errors come with HTTP 200.

const ORIGIN = 'https://wiki.example.com';
const KEY = 'mw_recorded_token';

const createMediawikiApi = () => {
  let calls = 0;
  const day = (k) => new Date(Date.UTC(2026, 11, 1) + k * 60000).toISOString().replace('.000', '');
  const rc = (k) => ({ type: k % 10 === 0 ? 'new' : 'edit', ns: 0, title: `Page ${k % 3}`, pageid: (k % 3) + 1, revid: 1000 + k, old_revid: 999 + k, rcid: 5000 + k, user: k % 2 ? 'Ana' : 'Ben', userid: k % 2 ? 1 : 2, oldlen: 100 + k, newlen: 110 + k, timestamp: day(k), comment: `edit ${k}`, minor: k === 1, bot: false, new: k % 10 === 0 });
  const le = (k) => ({ logid: 70 + k, ns: 2, title: `User:N${k}`, pageid: 0, logpage: 0, params: { userid: 10 + k }, type: 'newusers', action: 'create', user: `N${k}`, userid: 10 + k, timestamp: day(k * 100), comment: '' });
  const lists = {
    recentchanges: { prefix: 'rc', rows: Array.from({ length: 520 }, (_, i) => rc(i + 1)), start: 'rcstart' },
    logevents: { prefix: 'le', rows: Array.from({ length: 4 }, (_, i) => le(i + 1)), start: 'lestart' },
    allpages: { prefix: 'ap', rows: [{ pageid: 1, ns: 0, title: 'Page 0' }, { pageid: 2, ns: 0, title: 'Page 1' }, { pageid: 3, ns: 0, title: 'Page 2' }] },
    allcategories: { prefix: 'ac', rows: [{ category: 'Guides', size: 2, pages: 2, files: 0, subcats: 0 }, { category: 'Policies', size: 1, pages: 0, files: 0, subcats: 1 }] },
    allusers: { prefix: 'au', rows: [{ userid: 1, name: 'Ana', editcount: 260, registration: '2026-10-01T10:00:00Z', groups: ['*', 'user', 'sysop'] }, { userid: 2, name: 'Ben', editcount: 260, registration: '2026-10-02T10:00:00Z', groups: ['*', 'user'] }, { userid: 3, name: 'Cy', editcount: 0, registration: null, groups: ['*', 'user'] }] },
  };
  const handler = (req) => {
    const q = (k) => req.query.get(k);
    if (req.path !== '/w/api.php') return { status: 404, text: 'Not Found' };
    if (q('format') !== 'json' || q('formatversion') !== '2') return { json: { error: { code: 'badformat', info: 'Use format=json&formatversion=2.' } } };
    if (req.headers.authorization !== `Bearer ${KEY}`) return { json: { error: { code: 'mwoauth-invalid-authorization', info: 'The authorization headers in your request are not valid: Invalid access token' } } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'Service Unavailable' };
    if (q('meta') === 'siteinfo') return { json: { batchcomplete: true, query: { general: { sitename: 'Acme Wiki', generator: 'MediaWiki 1.43.0' } } } };
    const l = lists[q('list')];
    if (q('action') !== 'query' || !l) return { json: { error: { code: 'badvalue', info: 'Unrecognized value for parameter "list".' } } };
    let rows = l.rows;
    if (l.start && q(l.start)) rows = rows.filter((r) => r.timestamp >= q(l.start));
    const limit = Number(q(`${l.prefix}limit`) || 10);
    const from = Number(q(`${l.prefix}continue`) || 0);
    const page = rows.slice(from, from + limit);
    const out = { query: { [q('list')]: page } };
    if (from + limit < rows.length) out.continue = { [`${l.prefix}continue`]: String(from + limit), continue: '-||' };
    else out.batchcomplete = true;
    return { json: out };
  };
  const advance = () => { lists.recentchanges.rows.push(rc(521)); lists.logevents.rows.push(le(5)); };
  return { handler, key: KEY, advance };
};

module.exports = { createMediawikiApi, ORIGIN };
