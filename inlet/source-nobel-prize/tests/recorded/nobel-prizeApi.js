'use strict';
// Recorded Nobel Prize answers for the tests, written by hand in the shape of
// the Nobel Prize API 2.1 documentation (nobelprize.org/about/developer-zone-2);
// NOT captured from the real service. Every laureate in it is made up.
//
// /2.1/nobelPrizes and /2.1/laureates are { nobelPrizes | laureates: [...],
// meta: { offset, limit, count }, links }; names and places come in
// { en, no, se } objects. A bad parameter is a 400 { code, message }.

const ORIGIN = 'https://api.nobelprize.org';
const CATS = [['Chemistry', 'Kemi'], ['Literature', 'Litteratur'], ['Peace', 'Fred'], ['Physics', 'Fysik'], ['Physiology or Medicine', 'Fysiologi eller medicin']];
const t = (en) => ({ en, no: en, se: en });

const createNobelPrizeApi = () => {
  let years = 30; // 1995..2024, five categories, so 150 prizes
  const prize = (y, [en]) => {
    const n = en === 'Peace' && y % 4 === 0 ? 1 : (y % 3) + 1;
    const laureates = [];
    for (let k = 1; k <= n; k += 1) {
      const id = String((y - 1994) * 100 + CATS.findIndex((c) => c[0] === en) * 10 + k);
      laureates.push(en === 'Peace' && n === 1 ? { id, orgName: t(`Sample Peace Group ${y}`), portion: '1', sortOrder: '1', motivation: t('for sample work for peace'), links: [] }
        : { id, knownName: t(`Sample Person ${id}`), fullName: t(`Sample Q. Person ${id}`), portion: n === 1 ? '1' : n === 2 ? '1/2' : '1/3', sortOrder: String(k), motivation: t(`for sample discovery ${id}`), links: [] });
    }
    return { awardYear: String(y), category: t(en), categoryFullName: t(`The Nobel Prize in ${en}`), dateAwarded: `${y}-10-0${(y % 9) + 1}`, prizeAmount: 9000000 + y, prizeAmountAdjusted: 11000000 + y, links: [], laureates };
  };
  const allPrizes = () => {
    const out = [];
    for (let y = 1995; y < 1995 + years; y += 1) for (const c of CATS) out.push(prize(y, c));
    return out;
  };
  const people = () => allPrizes().flatMap((p) => p.laureates.map((l) => (l.orgName
    ? { id: l.id, orgName: l.orgName, nativeName: l.orgName.en, founded: { date: '1960-01-01', place: { country: t('Switzerland') } }, wikipedia: { slug: 'Sample', english: 'https://en.wikipedia.org/wiki/Sample' }, nobelPrizes: [{ awardYear: p.awardYear, category: p.category }] }
    : { id: l.id, knownName: l.knownName, givenName: t('Sample'), familyName: t(`Person ${l.id}`), fullName: l.fullName, gender: Number(l.id) % 2 ? 'female' : 'male', birth: { date: '1950-03-04', place: { city: t('Skopje'), country: t('Yugoslavia'), countryNow: t('North Macedonia'), continent: t('Europe'), locationString: t('Skopje, Yugoslavia (now North Macedonia)') } }, wikipedia: { slug: 'Sample', english: 'https://en.wikipedia.org/wiki/Sample' }, nobelPrizes: [{ awardYear: p.awardYear, category: p.category }] })));
  const page = (key, list, q) => {
    const offset = Number(q.get('offset') || 0); const limit = Number(q.get('limit') || 25);
    if (limit > 100 || limit < 1) return { status: 400, json: { code: '400', message: 'limit must be 1 to 100' } };
    return { json: { [key]: list.slice(offset, offset + limit), meta: { offset, limit, count: list.length }, links: { self: `${ORIGIN}/2.1/${key}?offset=${offset}` } } };
  };
  const handler = (req) => {
    if (req.path === '/2.1/nobelPrizes') return page('nobelPrizes', allPrizes(), req.query);
    if (req.path === '/2.1/laureates') return page('laureates', people(), req.query);
    return { status: 404, json: { code: '404', message: 'Not found' } };
  };
  const advance = () => { years += 1; };
  return { handler, advance };
};

module.exports = { createNobelPrizeApi, ORIGIN };
