'use strict';
// Recorded HaloPSA API for the tests, written by hand in the shape of its API
// documentation (halopsa.com/apidoc: /auth/token, Tickets, Client, Users,
// Agent, Asset); NOT captured from a real instance. Every ticket and client in
// it is made up.
//
// A client credentials token from /auth/token, sent as a bearer token. Lists
// answer { page_no, page_size, record_count, <list> } when pageinate=true,
// paged with page_size and page_no; Agent answers a plain list.

const ORIGIN = 'https://acme.halopsa.com';
const CLIENT = 'recorded-client-id';
const SECRET = 'recorded-client-secret';
const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.recorded.token';

const createHaloApi = () => {
  let calls = 0;
  const ticket = (id, summary, status) => ({ id, summary, status_id: status, tickettype_id: 1, priority_id: 3, client_id: 12, client_name: 'Riverside Clinic', site_id: 18, site_name: 'Main', user_id: 31, user_name: 'Jo Park', agent_id: 4, team: '1st Line', category_1: 'Hardware', sla_id: 1, onhold: false, dateoccurred: '2026-12-01T09:00:00', deadlinedate: '2026-12-03T17:00:00', respondbydate: '2026-12-01T13:00:00', fixbydate: '2026-12-03T17:00:00', lastactiondate: '2026-12-02T10:00:00', last_update: '2026-12-02T10:00:00' });
  const tickets = [ticket(2001, 'Printer offline', 2), ticket(2002, 'New starter laptop', 1), ticket(2003, 'VPN slow', 2)];
  const clients = [{ id: 12, name: 'Riverside Clinic', toplevel_id: 1, toplevel_name: 'Customers', inactive: false, website: 'https://clinic.example.com', main_phone: '555-0130', accountmanagertech: 4 }];
  const users = [{ id: 31, name: 'Jo Park', firstname: 'Jo', surname: 'Park', emailaddress: 'jo@example.com', phonenumber: null, client_id: 12, client_name: 'Riverside Clinic', site_id: 18, site_name: 'Main', inactive: false, isimportantcontact: true }, { id: 32, name: 'Ravi Shah', firstname: 'Ravi', surname: 'Shah', emailaddress: 'ravi@example.com', phonenumber: '555-0131', client_id: 12, client_name: 'Riverside Clinic', site_id: 18, site_name: 'Main', inactive: false, isimportantcontact: false }];
  const agents = [{ id: 4, name: 'Dana Tech', email: 'dana@msp.example.com', team: '1st Line', isdisabled: false, is_agent: true }, { id: 1, name: 'API Application', email: null, team: null, isdisabled: false, is_agent: true }];
  const assets = [{ id: 701, inventory_number: 'RC-PRN-01', key_field: 'HP LaserJet', assettype_id: 3, assettype_name: 'Printer', client_id: 12, client_name: 'Riverside Clinic', site_id: 18, site_name: 'Main', inactive: false }];
  const list = (name, all, req) => {
    if (req.query.get('pageinate') !== 'true') return { json: { record_count: all.length, [name]: all } };
    const size = Math.min(Number(req.query.get('page_size') || 50), 100);
    const no = Number(req.query.get('page_no') || 1);
    return { json: { page_no: no, page_size: size, record_count: all.length, [name]: all.slice((no - 1) * size, no * size) } };
  };
  const handler = (req) => {
    if (req.path === '/auth/token') {
      const f = new URLSearchParams(req.body);
      if (f.get('grant_type') !== 'client_credentials' || f.get('client_id') !== CLIENT || f.get('client_secret') !== SECRET) return { status: 401, json: { error: 'invalid_client' } };
      return { json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 3600, scope: f.get('scope') } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    switch (req.path) {
      case '/api/Agent/me': return { json: agents[1] };
      case '/api/Tickets': return list('tickets', tickets, req);
      case '/api/Client': return list('clients', clients, req);
      case '/api/Users': return list('users', users, req);
      case '/api/Agent': return { json: agents };
      case '/api/Asset': return list('assets', assets, req);
      default: return { status: 404, json: { message: 'Not found' } };
    }
  };
  const advance = () => {
    tickets[0] = { ...tickets[0], status_id: 9, last_update: '2026-12-20T10:00:00' };
    tickets.push(ticket(2004, 'Email bounce', 1));
  };
  return { handler, client: CLIENT, secret: SECRET, advance };
};

module.exports = { createHaloApi, ORIGIN };
