'use strict';
// Recorded Jitbit Helpdesk REST API for the tests, written by hand in the
// shape of Jitbit's API documentation (jitbit.com/docs/api); NOT captured
// from a real helpdesk. Every record in it is made up.
//
// Bearer token. Lists are plain arrays. Tickets are paged with offset and
// count (up to 300) and filtered by update day with updatedFrom (YYYY-MM-DD);
// users are paged with page and count; categories and companies are not paged.

const ORIGIN = 'https://acme.jitbit.com';
const TOKEN = 'jitbitRecordedToken01';

const createJitbitApi = () => {
  let calls = 0;
  const ticket = (n, subject, status, updated) => ({ IssueID: 1000 + n, Priority: 0, StatusID: status === 'Closed' ? 3 : 1, IssueDate: '2026-12-19T09:00:00', Subject: subject, Status: status, UpdatedByUser: true, UpdatedByPerformer: false, CategoryID: 5, UserName: 'jane', Technician: 'Tom Tech', FirstName: 'Jane', LastName: 'Doe', DueDate: null, TechFirstName: 'Tom', TechLastName: 'Tech', LastUpdated: updated, UpdatedForTechView: false, UserID: 21, CompanyID: 3, CompanyName: 'Acme', AssignedToUserID: 11, ResolvedDate: status === 'Closed' ? updated : null, SectionID: null, Category: 'Support', Origin: 'Email', Email: 'jane@example.com', HasChildren: false, LastUpdatedByUserID: 21, LastUpdatedUsername: 'jane', StartDate: null });
  const tickets = [ticket(1, 'Printer broken', 'New', '2026-12-20T10:00:00'), ticket(2, 'VPN access', 'Closed', '2026-12-21T11:00:00'), ticket(3, 'New laptop', 'In progress', '2026-12-22T12:00:00')];
  const categories = [{ CategoryID: 5, Name: 'Support', SectionID: null, Section: null, NameWithSection: 'Support', ForTechsOnly: false, FromAddress: null }];
  const users = [{ UserID: 11, FirstName: 'Tom', LastName: 'Tech', Notes: '', Location: 'HQ', Phone: '', CompanyName: 'Acme', CompanyId: 3, DepartmentID: null, LastSeen: '2026-12-22T08:00:00', Username: 'tom', Email: 'tom@example.com', IsAdmin: true, Disabled: false }, { UserID: 21, FirstName: 'Jane', LastName: 'Doe', Notes: '', Location: '', Phone: '', CompanyName: 'Acme', CompanyId: 3, DepartmentID: null, LastSeen: '2026-12-22T09:00:00', Username: 'jane', Email: 'jane@example.com', IsAdmin: false, Disabled: false }];
  const companies = [{ CompanyID: 3, Name: 'Acme', EmailDomain: 'example.com', Notes: '' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { Message: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const p = req.path.replace(/^\/helpdesk\/api/, '');
    if (p === '/Tickets') {
      const count = Math.min(Number(req.query.get('count') || 10), 300);
      const offset = Number(req.query.get('offset') || 0);
      const from = req.query.get('updatedFrom');
      if (from && !/^\d{4}-\d\d-\d\d$/.test(from)) return { status: 400, json: { Message: 'updatedFrom' } };
      const list = tickets.filter((t) => !from || t.LastUpdated.slice(0, 10) >= from).sort((a, b) => b.LastUpdated.localeCompare(a.LastUpdated));
      return { json: list.slice(offset, offset + count) };
    }
    if (p === '/categories') return { json: categories };
    if (p === '/Users') { const c = Number(req.query.get('count') || 500); const pg = Number(req.query.get('page') || 1); return { json: users.slice((pg - 1) * c, pg * c) }; }
    if (p === '/Companies') return { json: companies };
    return { status: 404, json: { Message: 'No HTTP resource was found.' } };
  };
  const advance = () => { tickets.push(ticket(4, 'Email bounce', 'New', '2026-12-23T09:00:00')); tickets[2].Status = 'Closed'; tickets[2].LastUpdated = '2026-12-23T10:00:00'; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createJitbitApi, ORIGIN };
