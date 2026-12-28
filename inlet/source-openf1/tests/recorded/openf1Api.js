'use strict';
// Recorded OpenF1 API for the tests, written by hand in the shape of its
// documentation (openf1.org/docs); NOT captured from the real API. The
// meetings, sessions, drivers and results in it are made up.
//
// Historical data needs no key. Every call answers a list and takes filters
// as query parameters (year, session_key); a filter that matches nothing is
// HTTP 404 { detail: "No results found." }. Times are ISO with an offset.

const ORIGIN = 'https://api.openf1.org';

const createOpenF1Api = () => {
  let sessions = [
    { session_key: 9001, session_name: 'Qualifying', session_type: 'Qualifying', meeting_key: 1250, date_start: '2025-03-15T05:00:00+00:00', date_end: '2025-03-15T06:00:00+00:00' },
    { session_key: 9002, session_name: 'Race', session_type: 'Race', meeting_key: 1250, date_start: '2025-03-16T04:00:00+00:00', date_end: '2025-03-16T06:00:00+00:00' },
    { session_key: 9003, session_name: 'Race', session_type: 'Race', meeting_key: 1251, date_start: '2099-03-23T07:00:00+00:00', date_end: '2099-03-23T09:00:00+00:00' },
  ];
  let calls = 0;
  const place = (k) => ({ location: k === 1250 ? 'Melbourne' : 'Shanghai', country_key: k === 1250 ? 5 : 53, country_code: k === 1250 ? 'AUS' : 'CHN', country_name: k === 1250 ? 'Australia' : 'China', circuit_key: k === 1250 ? 10 : 49, circuit_short_name: k === 1250 ? 'Melbourne' : 'Shanghai', gmt_offset: '11:00:00', year: 2025 });
  const none = { status: 404, json: { detail: 'No results found.' } };
  const drivers = [[1, 'Max', 'Verstappen', 'Red Bull Racing', '3671C6'], [4, 'Lando', 'Norris', 'McLaren', 'FF8000']];
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/v1/meetings') {
      if (q.get('year') !== '2025') return none;
      return { json: [1250, 1251].map((k) => ({ meeting_key: k, meeting_name: k === 1250 ? 'Australian Grand Prix' : 'Chinese Grand Prix', meeting_official_name: `FORMULA 1 GRAND PRIX ${k}`, date_start: k === 1250 ? '2025-03-14T01:30:00+00:00' : '2099-03-21T03:30:00+00:00', ...place(k) })) };
    }
    if (req.path === '/v1/sessions') return q.get('year') === '2025' ? { json: sessions.map((s) => ({ ...s, ...place(s.meeting_key) })) } : none;
    const s = sessions.find((x) => String(x.session_key) === q.get('session_key'));
    if (req.path === '/v1/drivers') return s ? { json: drivers.map(([n, f, l, t, c]) => ({ meeting_key: s.meeting_key, session_key: s.session_key, driver_number: n, broadcast_name: `${f[0]} ${l.toUpperCase()}`, full_name: `${f} ${l.toUpperCase()}`, name_acronym: l.slice(0, 3).toUpperCase(), team_name: t, team_colour: c, first_name: f, last_name: l, headshot_url: `https://media.example.com/${l}.png`, country_code: null })) } : none;
    if (req.path === '/v1/session_result') {
      if (!s || s.date_end > '2098') return none;
      const quali = s.session_type === 'Qualifying';
      return { json: drivers.map(([n], i) => ({ position: i + 1, driver_number: n, number_of_laps: quali ? 20 : 57, points: quali ? undefined : [25, 18][i], dnf: false, dns: false, dsq: false, duration: quali ? [75.9 + i, 75.4 + i, 75.1 + i] : 5450.2 + i * 1.2, gap_to_leader: quali ? [0, 0.1, 0.2].map((g) => g * i) : i ? 1.2 : 0, meeting_key: s.meeting_key, session_key: s.session_key })) };
    }
    return { status: 404, json: { detail: 'Not Found' } };
  };
  return { handler, advance: () => { sessions = sessions.map((x) => (x.session_key === 9003 ? { ...x, date_start: '2025-03-23T07:00:00+00:00', date_end: '2025-03-23T09:00:00+00:00' } : x)); } };
};

module.exports = { createOpenF1Api, ORIGIN };
