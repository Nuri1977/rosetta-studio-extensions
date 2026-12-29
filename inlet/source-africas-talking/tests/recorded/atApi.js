'use strict';
// Recorded Africa's Talking API for the tests, written by hand in the shape of
// its documentation (developers.africastalking.com); NOT captured from the
// real API. Every value in it, phone numbers too, is made up.
//
// Every call sends the key in an apiKey header and the app username in the
// query; a wrong pair is HTTP 401 with a line of text. user answers
// { UserData: { balance: "KES 1785.50" } }. messaging and subscription give
// the records with an id above lastReceivedId, oldest first, a page at a time.

const ORIGIN = 'https://api.africastalking.com';
const KEY = 'at-test-key';
const USER = 'myapp';

const createAtApi = () => {
  let inbox = 3;
  let calls = 0;
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (req.headers.apikey !== KEY || q.get('username') !== USER) return { status: 401, text: 'The supplied authentication is invalid' };
    if (calls === 4) return { status: 429, text: 'Too Many Requests' };
    const after = Number(q.get('lastReceivedId'));
    if (!Number.isFinite(after)) return { status: 400, text: 'Invalid lastReceivedId' };
    if (req.path === '/version1/user') return { json: { UserData: { balance: 'KES 1785.50' } } };
    if (req.path === '/version1/messaging') {
      const all = Array.from({ length: inbox }, (_, k) => ({ linkId: `SampleLinkId${k}`, text: `Hello ${k}`, to: '28901', id: 100 + k, date: `2026-12-${20 + k}T10:00:00.000Z`, from: `+2547000000${k}` }));
      return { json: { SMSMessageData: { Messages: all.filter((m) => m.id > after).slice(0, 2) } } };
    }
    if (req.path === '/version1/subscription') {
      if (q.get('shortCode') !== '12345' || q.get('keyword') !== 'news') return { status: 400, text: 'Invalid shortCode or keyword' };
      const all = [1, 2].map((k) => ({ phoneNumber: `+2547110000${k}`, id: 500 + k, date: '2026-12-01T08:00:00.000Z' }));
      return { json: { responses: all.filter((s) => s.id > after) } };
    }
    return { status: 404, text: 'Not found' };
  };
  return { handler, advance: () => { inbox = 5; }, KEY, USER };
};

module.exports = { createAtApi, ORIGIN, KEY, USER };
