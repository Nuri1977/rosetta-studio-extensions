'use strict';
// Recorded Congress.gov API v3 for the tests, written by hand in the shape of
// its documentation (api.congress.gov and github.com/LibraryOfCongress/api.congress.gov);
// NOT captured from the real API. Every value in it is made up.
//
// The api.data.gov key goes in the api_key query parameter. Lists take
// format=json, limit (at most 250), offset, fromDateTime (YYYY-MM-DDTHH:MM:SSZ)
// and sort=updateDate+asc, and answer { <list>: [...], pagination: { count,
// next } } where next is the next page's address without the key. A bad key
// answers 403 { error: { code, message } }.

const ORIGIN = 'https://api.congress.gov';
const KEY = 'cg0123456789abcdef0123456789abcdef01234567';
const PAGE = 2; // the recorded API gives two a page, to show paging

const createCongressApi = () => {
  let changed = false;
  let calls = 0;
  const bill = (n, upd, title) => ({ congress: 119, type: 'HR', number: String(n), originChamber: 'House', originChamberCode: 'H', title, updateDate: upd, updateDateIncludingText: upd, latestAction: { actionDate: upd.slice(0, 10), text: 'Referred to the Committee on Ways and Means.' }, url: `https://api.congress.gov/v3/bill/119/hr/${n}?format=json` });
  const lists = () => ({
    bill: [bill(101, '2026-12-20T10:00:00Z', 'A bill one'), bill(102, '2026-12-21T10:00:00Z', 'A bill two'), changed ? bill(103, '2026-12-23T09:00:00Z', 'A bill three, renamed') : bill(103, '2026-12-22T10:00:00Z', 'A bill three'), ...(changed ? [bill(104, '2026-12-24T10:00:00Z', 'A bill four')] : [])],
    amendment: [{ congress: 119, type: 'SAMDT', number: '7', purpose: null, description: 'An amendment to strike section 2.', updateDate: '2026-12-21T12:00:00Z', latestAction: { actionDate: '2026-12-21', text: 'Amendment SA 7 proposed.' }, url: 'https://api.congress.gov/v3/amendment/119/samdt/7?format=json' }],
    member: [{ bioguideId: 'A000001', name: 'Doe, Jane', partyName: 'Democratic', state: 'Ohio', district: 3, terms: { item: [{ chamber: 'House of Representatives', startYear: 2023 }] }, depiction: { imageUrl: 'https://www.congress.gov/img/member/a000001.jpg' }, updateDate: '2026-12-20T08:00:00Z', url: 'https://api.congress.gov/v3/member/A000001?format=json' }, { bioguideId: 'B000002', name: 'Roe, John', partyName: 'Republican', state: 'Texas', district: null, terms: { item: [{ chamber: 'Senate', startYear: 2019 }] }, depiction: null, updateDate: '2026-12-21T08:00:00Z', url: 'https://api.congress.gov/v3/member/B000002?format=json' }],
  });
  const page = (req, name, all) => {
    const o = Number(req.query.get('offset') || 0); const l = Math.min(Number(req.query.get('limit')), PAGE);
    const next = new URLSearchParams(req.query); next.delete('api_key'); next.set('offset', String(o + l));
    return { json: { [name]: all.slice(o, o + l), pagination: { count: all.length, ...(o + l < all.length ? { next: `${ORIGIN}${req.path}?${next}` } : {}) }, request: { contentType: 'application/json', format: 'json' } } };
  };
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://api.congress.gov/sign-up/' } } };
    if (q.get('format') !== 'json') return { status: 400, json: { error: 'format must be json' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit.' } } };
    if (req.path === '/v3/congress/current') return { json: { congress: { name: '119th Congress', number: 119, startYear: '2025', endYear: '2026' } } };
    const name = req.path.slice(4);
    if (['bill', 'amendment', 'member'].includes(name)) {
      const from = q.get('fromDateTime');
      if (from && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(from)) return { status: 400, json: { error: 'fromDateTime must be YYYY-MM-DDT00:00:00Z' } };
      if (name !== 'member' && q.get('sort') !== 'updateDate asc') return { status: 400, json: { error: 'bad sort' } };
      return page(req, `${name}s`, lists()[name].filter((x) => !from || x.updateDate >= from));
    }
    if (req.path === '/v3/committee') return page(req, 'committees', [{ systemCode: 'hswm00', name: 'Ways and Means Committee', chamber: 'House', committeeTypeCode: 'Standing', parent: null, subcommittees: [{ name: 'Trade Subcommittee', systemCode: 'hswm04' }], updateDate: '2026-12-01T00:00:00Z', url: 'https://api.congress.gov/v3/committee/house/hswm00?format=json' }, { systemCode: 'hswm04', name: 'Trade Subcommittee', chamber: 'House', committeeTypeCode: 'Subcommittee', parent: { systemCode: 'hswm00', name: 'Ways and Means Committee' }, subcommittees: [], updateDate: '2026-12-01T00:00:00Z', url: 'https://api.congress.gov/v3/committee/house/hswm04?format=json' }]);
    if (req.path === '/v3/congress') return page(req, 'congresses', [{ name: '119th Congress', startYear: '2025', endYear: '2026', sessions: [{ chamber: 'House of Representatives', number: 1, startDate: '2025-01-03', type: 'R' }], url: 'https://api.congress.gov/v3/congress/119?format=json' }, { name: '118th Congress', startYear: '2023', endYear: '2024', sessions: [], url: 'https://api.congress.gov/v3/congress/118?format=json' }]);
    return { status: 404, json: { error: 'Unknown resource' } };
  };
  return { handler, advance: () => { changed = true; } };
};

module.exports = { createCongressApi, ORIGIN, KEY };
