'use strict';
// Recorded BTCPay Server Greenfield API for the tests, written by hand in the
// shape of its API reference (docs.btcpayserver.org/API/Greenfield/v1: stores,
// invoices, payment-requests, pull-payments); NOT captured from a real server.
// Every store and invoice in it is made up.
//
// Authorization: token …. Lists answer a plain JSON list; invoices are paged
// with skip and take. Times are Unix seconds; amounts are decimal text.

const ORIGIN = 'https://btcpay.example.com';
const KEY = 'recorded0btcpay1api2key3';

const createBtcpayApi = () => {
  let calls = 0;
  const stores = [{ id: 'StoreA111', name: 'Coffee Shop', website: 'https://coffee.example.com', defaultCurrency: 'EUR', speedPolicy: 'MediumSpeed', invoiceExpiration: 900, monitoringExpiration: 86400, archived: false }, { id: 'StoreB222', name: 'Book Shop', website: null, defaultCurrency: 'USD', speedPolicy: 'HighSpeed', invoiceExpiration: 900, monitoringExpiration: 86400, archived: false }];
  const inv = (id, storeId, status, amount, t) => ({ id, storeId, type: 'Standard', status, additionalStatus: 'None', amount, currency: storeId === 'StoreA111' ? 'EUR' : 'USD', metadata: { orderId: `O-${id}`, buyerEmail: 'buyer@example.com' }, checkoutLink: `${ORIGIN}/i/${id}`, archived: false, createdTime: t, expirationTime: t + 900, monitoringExpiration: t + 86400 });
  const invoices = { StoreA111: [inv('InvA1', 'StoreA111', 'Settled', '4.50', 1765000000), inv('InvA2', 'StoreA111', 'New', '3.20', 1765100000)], StoreB222: [inv('InvB1', 'StoreB222', 'Expired', '19.99', 1765200000)] };
  const prs = { StoreA111: [{ id: 'PrA1', storeId: 'StoreA111', title: 'Catering order', status: 'Pending', amount: '120.00', currency: 'EUR', email: null, archived: false, createdTime: 1765000000, expiryDate: null }], StoreB222: [] };
  const pps = { StoreA111: [], StoreB222: [{ id: 'PpB1', name: 'Author refunds', description: '', amount: '50.00', currency: 'USD', archived: false, autoApproveClaims: false, startsAt: 1765000000, expiresAt: null, viewLink: `${ORIGIN}/pull-payments/PpB1` }] };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${KEY}`) return { status: 401, json: { code: 'unauthenticated', message: 'Authentication is required for accessing this endpoint' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'rate-limited', message: 'Too many requests' } };
    if (req.path === '/api/v1/stores') return { json: stores };
    const m = req.path.match(/^\/api\/v1\/stores\/([^/]+)\/(invoices|payment-requests|pull-payments)$/);
    if (!m || !invoices[m[1]]) return { status: 404, json: { code: 'not-found', message: 'Not found' } };
    if (m[2] === 'invoices') {
      const skip = Number(req.query.get('skip') || 0);
      const take = Number(req.query.get('take') || 50);
      return { json: invoices[m[1]].slice(skip, skip + take) };
    }
    return { json: (m[2] === 'payment-requests' ? prs : pps)[m[1]] };
  };
  const advance = () => {
    invoices.StoreA111[1] = { ...invoices.StoreA111[1], status: 'Settled' };
    invoices.StoreB222.push(inv('InvB2', 'StoreB222', 'New', '12.00', 1766000000));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createBtcpayApi, ORIGIN };
