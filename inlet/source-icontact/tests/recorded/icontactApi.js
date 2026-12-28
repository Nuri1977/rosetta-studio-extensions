'use strict';
// Recorded iContact API 2.2 for the tests, written by hand in the shape of the
// iContact API documentation (icontact.com/developerportal); NOT captured from
// a real account. Every name in it is made up.
//
// The API-Version, API-AppId, API-Username and API-Password headers on
// app.icontact.com/icp. /a/<account> answers { account }; the client folder's
// lists answer { <list>, limit, offset, total } with limit and offset. Times
// have no zone. A refused login answers 401 { errors: [text] }.

const ORIGIN = 'https://app.icontact.com';
const ts = (m) => new Date(Date.UTC(2026, 3, 1) + m * 60000).toISOString().replace('T', ' ').slice(0, 19);

const createIcontactApi = () => {
  let calls = 0;
  let total = 1210;
  const contact = (k) => ({ contactId: String(3000 + k), email: `reader${k}@example.com`, firstName: `Kim${k}`, lastName: 'Park', prefix: '', suffix: '', business: '', street: '', city: 'Raleigh', state: 'NC', postalCode: '27601', phone: '', fax: '', status: k % 50 ? 'normal' : 'bounced', bounceCount: k % 50 ? '0' : '3', createDate: ts(k * 30) });
  const page = (key, rows, req) => { const l = Number(req.query.get('limit') || 20); const o = Number(req.query.get('offset') || 0); return { json: { [key]: rows.slice(o, o + l), limit: l, offset: o, total: rows.length } }; };
  const handler = (req) => {
    const h = req.headers;
    if (h['api-version'] !== '2.2' || h['api-appid'] !== 'app-77' || h['api-username'] !== 'kim@example.com' || h['api-password'] !== 'appPass!') return { status: 401, json: { errors: ['Authorization failed'] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: ['Too many requests'] } };
    if (req.path === '/icp/a/1234') return { json: { account: { accountId: '1234', companyName: 'Park Books', enabled: 1 } } };
    const p = req.path.replace('/icp/a/1234/c/5678', '');
    if (p === '/contacts') return page('contacts', Array.from({ length: total }, (_, k) => contact(k)), req);
    if (p === '/lists') return page('lists', [{ listId: '11', name: 'newsletter', publicname: 'Monthly news', description: '', emailOwnerOnChange: '0', welcomeOnManualAdd: '0', welcomeOnSignupAdd: '1', welcomeMessageId: '41' }, { listId: '12', name: 'events', publicname: 'Book signings', description: 'Local', emailOwnerOnChange: '1', welcomeOnManualAdd: '0', welcomeOnSignupAdd: '0', welcomeMessageId: null }], req);
    if (p === '/subscriptions') return page('subscriptions', Array.from({ length: 30 }, (_, k) => ({ subscriptionId: `11_${3000 + k}`, listId: '11', contactId: String(3000 + k), status: k % 10 ? 'normal' : 'unsubscribed', confirmationMessageId: null, addDate: ts(k * 30 + 1) })), req);
    if (p === '/segments') return page('segments', [{ segmentId: '7', listId: '11', name: 'Raleigh', description: 'City is Raleigh' }], req);
    if (p === '/campaigns') return page('campaigns', [{ campaignId: '21', name: 'Default', description: '', fromName: 'Park Books', fromEmail: 'news@parkbooks.example', forwardToFriend: 1, clickTrackMode: 1, subscriptionManagement: 1, archiveByDefault: 1 }], req);
    if (p === '/messages') return page('messages', [41, 42, 43].map((k) => ({ messageId: String(k), campaignId: '21', messageType: k === 41 ? 'welcome' : 'normal', messageName: `Issue ${k}`, subject: `News ${k}`, createDate: ts(k * 1000) })), req);
    return { status: 404, json: { errors: ['Not found'] } };
  };
  return { handler, advance: () => { total = 1215; } };
};

module.exports = { createIcontactApi, ORIGIN };
