'use strict';
// Recorded Atera API v3 for the tests, written by hand in the shape of Atera's
// API documentation (app.atera.com/apidocs); NOT captured from a real
// account. Every name and address in it is made up.
//
// X-API-KEY header. Lists are { items, totalItemCount, page, itemsInPage,
// totalPages, prevLink, nextLink } and take page and itemsInPage (50 at most).
// Times have no zone. Errors are { Message }; one 429.

const ORIGIN = 'https://app.atera.com';
const KEY = 'atera-recorded-key';
const HOUR = 3600 * 1000;

const createAteraApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const t = (ms) => new Date(ms).toISOString().replace('Z', '').replace(/\.(\d\d)\d$/, '.$1');
  const customer = (k) => ({ CustomerID: k, CustomerName: `Customer ${k}`, CreatedOn: t(T0), LastModified: t(T0 + k * HOUR), BusinessNumber: '', Domain: `c${k}.example.com`, Address: '', City: 'Springfield', State: '', Country: 'US', Phone: '', Fax: '', Notes: '', Links: '', Longitude: 0, Latitude: 0, ZipCodeStr: '00000' });
  const customers = Array.from({ length: 60 }, (_, k) => customer(k + 1));
  const contacts = [1, 2].map((k) => ({ EndUserID: 100 + k, CustomerID: 1, CustomerName: 'Customer 1', Firstname: 'Contact', Lastname: `${k}`, JobTitle: 'Office manager', Email: `contact${k}@example.com`, Phone: '', MobilePhone: '', IsContactPerson: k === 1, InIgnoreMode: false, CreatedOn: t(T0), LastModified: t(T0) }));
  const agent = (k) => ({ AgentID: 200 + k, MachineID: 300 + k, DeviceGuid: `guid-${k}`, CustomerID: 1, CustomerName: 'Customer 1', AgentName: `PC-${k}`, SystemName: `PC-${k}`, MachineName: `PC-${k}`, DomainName: 'WORKGROUP', CurrentLoggedUsers: 'user', Online: k === 1, OS: 'Windows 11 Pro', OSType: 'Work Station', IpAddresses: ['10.0.0.' + k], Vendor: 'Dell', VendorSerialNumber: `SN${k}`, Processor: 'Intel', Memory: 16384, AgentVersion: '1.8', Favorite: false, LastRebootTime: t(T0 + HOUR), Created: t(T0), Modified: t(T0 + 2 * HOUR) });
  const agents = [agent(1), agent(2)];
  const ticket = (k) => ({ TicketID: 400 + k, TicketTitle: `Printer ${k}`, TicketPriority: 'Medium', TicketImpact: 'Minor', TicketStatus: k === 1 ? 'Closed' : 'Open', TicketSource: 'Email', TicketType: 'Incident', EndUserID: 101, EndUserEmail: 'contact1@example.com', EndUserFirstName: 'Contact', EndUserLastName: '1', TechnicianContactID: 5, TechnicianEmail: 'tech@example.com', CustomerID: 1, CustomerName: 'Customer 1', TicketCreatedDate: t(T0 + k * HOUR), TicketResolvedDate: k === 1 ? t(T0 + 5 * HOUR) : null, LastEndUserCommentTimestamp: null, LastTechnicianCommentTimestamp: t(T0 + 3 * HOUR) });
  const tickets = [ticket(1), ticket(2)];
  const alerts = [{ AlertID: 500, Code: 1, Source: 'Disk', Title: 'Low disk space', Severity: 'Warning', Created: t(T0 + HOUR), SnoozedEndDate: null, DeviceGuid: 'guid-1', AdditionalInfo: '', Archived: false, AlertCategoryID: 'Hardware', ArchivedDate: null, TicketID: null, AlertMessage: 'C: below 10%', DeviceName: 'PC-1', CustomerID: 1, CustomerName: 'Customer 1' }];
  const wrap = (list, q) => { const per = Number(q.get('itemsInPage') || 20); const p = Number(q.get('page') || 1); const totalPages = Math.max(1, Math.ceil(list.length / per)); return { items: list.slice((p - 1) * per, p * per), totalItemCount: list.length, page: p, itemsInPage: per, totalPages, prevLink: '', nextLink: p < totalPages ? `${ORIGIN}/api/v3/x?page=${p + 1}&itemsInPage=${per}` : '' }; };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { Message: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests' } };
    const lists = { customers, contacts, agents, tickets, alerts };
    const m = req.path.match(/^\/api\/v3\/(\w+)$/);
    if (m && lists[m[1]]) return { json: wrap(lists[m[1]], req.query) };
    return { status: 404, json: { Message: 'Not found' } };
  };
  return { handler, key: KEY, advance: () => tickets.push(ticket(3)) };
};

module.exports = { createAteraApi, ORIGIN };
