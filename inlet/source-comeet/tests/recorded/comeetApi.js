'use strict';
// Recorded Comeet Careers API (2.0) for the tests, written by hand in the
// shape of Comeet's API reference (developers.comeet.com); NOT captured from a
// real company. Every name in it is made up.
//
// www.comeet.co/careers-api/2.0/company/<uid>/positions?token=<token> answers
// the published positions as one plain array (details=true adds the
// description sections). Errors are { error }; one 429 on the way.

const ORIGIN = 'https://www.comeet.co';
const UID = '12.345';
const KEY = 'comeet_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createComeetApi = () => {
  let calls = 0;
  const positions = [];
  const add = (k) => positions.push({ uid: `A${k}.00${k}`, name: `Engineer ${k}`, department: k % 2 ? 'R&D' : 'Sales', email: `jobs+${k}@acme.example`, employment_type: 'Full-time', experience_level: k % 3 ? 'Mid-level' : 'Senior', workplace_type: ['On-site', 'Hybrid', 'Remote'][k % 3], internal_use_custom_id: `REQ-${k}`, company_name: 'Acme', location: { name: k % 2 ? 'Skopje' : 'Berlin', country: k % 2 ? 'MK' : 'DE', city: k % 2 ? 'Skopje' : 'Berlin', state: null, postal_code: null, street_name: null, street_number: null, timezone: 'Europe/Skopje', is_remote: k % 3 === 2 }, categories: [{ name: 'Team', value: 'Platform', order: 1 }], url_comeet_hosted_page: `https://www.comeet.com/jobs/acme/12.345/engineer-${k}/A${k}`, url_active_page: `https://acme.example/careers/${k}`, position_url: `https://www.comeet.co/careers-api/2.0/company/${UID}/positions/A${k}`, picture_url: null, time_updated: iso(T0 + k * 3600000), details: [{ name: 'Description', value: `<p>Role ${k}</p>`, order: 1 }, { name: 'Requirements', value: '<ul><li>Node</li></ul>', order: 2 }] });
  for (let k = 0; k < 9; k += 1) add(k);
  const handler = (req) => {
    if (req.path !== `/careers-api/2.0/company/${UID}/positions`) return { status: 404, json: { error: 'Company not found' } };
    if (req.query.get('token') !== KEY) return { status: 401, json: { error: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const withDetails = req.query.get('details') === 'true';
    return { json: positions.map((p) => (withDetails ? p : { ...p, details: undefined })) };
  };
  return { uid: UID, key: KEY, handler, advance: () => { add(9); positions[1].name = 'Engineer 1, renamed'; } };
};

module.exports = { createComeetApi, ORIGIN };
