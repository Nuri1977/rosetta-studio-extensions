'use strict';
// Recorded Litmos REST API (v1.svc) for the tests, written by hand in the
// shape of Litmos' API documentation; NOT captured from a real account. Every
// name in it is made up.
//
// apikey header on api.litmos.com/v1.svc; every call carries source and
// format=json. Lists answer a plain array and take start (a record index) and
// limit (at most 1000). Errors are { Message }; one 429 on the way.

const ORIGIN = 'https://api.litmos.com';
const KEY = 'litmos_recorded_key';

const createLitmosApi = () => {
  let calls = 0;
  const data = { users: [], courses: [], teams: [], learningpaths: [] };
  const addUser = (k) => data.users.push({ Id: `U${k}abc`, UserName: `learner${k}@example.com`, FirstName: 'Learner', LastName: `${k}`, Active: k % 10 !== 9, Email: `learner${k}@example.com`, AccessLevel: k < 2 ? 'Account_Owner' : 'Learner', Brand: 'Default' });
  for (let k = 0; k < 2150; k += 1) addUser(k);
  data.courses = [1, 2, 3].map((k) => ({ Id: `C${k}xyz`, Code: `C-${k}`, Name: `Course ${k}`, Active: k !== 3, ForSale: k === 2, OriginalId: 1000 + k, Description: 'About', EcommerceShortDescription: '', EcommerceLongDescription: '', CourseCodeForBulkImport: `BULK${k}`, Price: k === 2 ? 25.5 : 0, AccessTillDate: null, AccessTillDays: k === 1 ? 30 : null, CourseTeamLibrary: false }));
  data.teams = [{ Id: 'T1', Name: 'Sales', TeamCodeForBulkImport: 'SALES', ParentTeamId: '' }, { Id: 'T2', Name: 'Sales East', TeamCodeForBulkImport: 'SALESE', ParentTeamId: 'T1' }];
  data.learningpaths = [{ Id: 'L1', Name: 'Onboarding', Description: 'First week', Active: true, ForSale: false, OriginalId: 77, Price: 0 }];
  const handler = (req) => {
    if (req.headers.apikey !== KEY) return { status: 401, json: { Message: 'Invalid API key' } };
    if (req.query.get('format') !== 'json' || !req.query.get('source')) return { status: 400, json: { Message: 'source and format are required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests' } };
    const name = req.path.replace('/v1.svc/', '');
    if (!data[name]) return { status: 404, json: { Message: 'Not found' } };
    const start = Number(req.query.get('start') || 0);
    const limit = Math.min(Number(req.query.get('limit') || 100), 1000);
    return { json: data[name].slice(start, start + limit) };
  };
  return { key: KEY, handler, advance: () => { addUser(2150); data.users[3].LastName = '3, renamed'; } };
};

module.exports = { createLitmosApi, ORIGIN };
