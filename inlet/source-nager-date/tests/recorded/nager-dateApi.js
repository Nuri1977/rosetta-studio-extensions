'use strict';
// Recorded Nager.Date answers for the tests, written by hand in the shape of
// the Nager.Date API v3 documentation (date.nager.at/Api); NOT captured from
// the real service. The holidays in it are made up.
//
// /api/v3/PublicHolidays/{year}/{country} and /LongWeekend/{year}/{country}
// are lists; /CountryInfo/{country} is one object; an unknown country is a
// 404 problem object { type, title, status }.

const ORIGIN = 'https://date.nager.at';
const COUNTRIES = { MK: { commonName: 'North Macedonia', officialName: 'Republic of North Macedonia', region: 'Europe', borders: ['AL', 'BG', 'GR', 'RS'] }, DE: { commonName: 'Germany', officialName: 'Federal Republic of Germany', region: 'Europe', borders: ['AT', 'CH', 'FR', 'PL'] } };

const createNagerDateApi = () => {
  let extra = 0;
  const notFound = { status: 404, json: { type: 'https://tools.ietf.org/html/rfc7231#section-6.5.4', title: 'Not Found', status: 404 } };
  const holidays = (year, cc) => {
    const n = cc === 'MK' ? 8 : 10;
    const list = [];
    for (let k = 1; k <= n; k += 1) list.push({ date: `${year}-${String(k).padStart(2, '0')}-1${k % 9}`, localName: `Празник ${k}`, name: `Sample Day ${k}`, countryCode: cc, fixed: k % 2 === 0, global: k !== 3, counties: k === 3 ? [`${cc}-01`] : null, launchYear: k === 5 ? 1991 : null, types: k === 4 ? ['Public', 'Bank'] : ['Public'] });
    if (cc === 'MK' && extra) list.push({ date: `${year}-12-08`, localName: 'Нов празник', name: 'Sample New Day', countryCode: cc, fixed: true, global: true, counties: null, launchYear: null, types: ['Observance'] });
    return list;
  };
  const weekends = (year, cc) => [1, 2, 3].slice(0, cc === 'MK' ? 3 : 2).map((k) => ({ startDate: `${year}-0${k * 3}-0${k + 1}`, endDate: `${year}-0${k * 3}-0${k + 3}`, dayCount: 3, needBridgeDay: k === 2, ...(k === 2 ? { bridgeDays: [`${year}-0${k * 3}-0${k + 2}`] } : {}) }));
  const handler = (req) => {
    if (req.path === '/api/v3/AvailableCountries') return { json: Object.keys(COUNTRIES).concat('US').map((countryCode) => ({ countryCode, name: COUNTRIES[countryCode] ? COUNTRIES[countryCode].commonName : 'United States' })) };
    let m = req.path.match(/^\/api\/v3\/CountryInfo\/([A-Z]{2})$/);
    if (m) return COUNTRIES[m[1]] ? { json: { ...COUNTRIES[m[1]], countryCode: m[1] } } : notFound;
    m = req.path.match(/^\/api\/v3\/(PublicHolidays|LongWeekend)\/(\d{4})\/([A-Z]{2})$/);
    if (!m || !COUNTRIES[m[3]]) return notFound;
    return { json: m[1] === 'PublicHolidays' ? holidays(m[2], m[3]) : weekends(m[2], m[3]) };
  };
  const advance = () => { extra = 1; };
  return { handler, advance };
};

module.exports = { createNagerDateApi, ORIGIN };
