'use strict';
// Recorded Kill Bill API for the tests, written by hand in the shape of Kill
// Bill's API documentation (killbill.github.io/slate and its Swagger spec);
// NOT captured from a real server. Every account, invoice and payment in it
// is made up.
//
// Basic sign-in plus the tenant's X-Killbill-ApiKey and X-Killbill-ApiSecret.
// GET /1.0/kb/<thing>/pagination takes offset and limit and answers a plain
// array (counts in X-Killbill-Pagination-* headers).

const ORIGIN = 'https://killbill.example.com';
const USER = 'admin';
const PASSWORD = 'kb-recorded';
const API_KEY = 'shop';
const API_SECRET = 'shop-secret';

const createKillBillApi = () => {
  let calls = 0;
  const account = (n, name, balance) => ({ accountId: `acc-${n}`, externalKey: `cust-${n}`, name, firstNameLength: name.indexOf(' '), email: `${name.split(' ')[0].toLowerCase()}@example.org`, company: null, currency: 'EUR', billCycleDayLocal: 1, parentAccountId: null, isPaymentDelegatedToParent: false, paymentMethodId: `pm-${n}`, referenceTime: '2026-01-01T10:00:00.000Z', timeZone: 'Europe/Skopje', address1: 'Main 1', address2: null, city: 'Skopje', state: null, postalCode: '1000', country: 'MK', locale: 'en_US', phone: null, notes: null, isMigrated: false, accountBalance: balance, accountCBA: 0, auditLogs: [] });
  const accounts = [account(1, 'Ana Petrova', 0), account(2, 'Bo Lind', 29.95)];
  const sub = (n, acc, plan, state) => ({ accountId: acc, bundleId: `bun-${n}`, subscriptionId: `sub-${n}`, externalKey: `bun-${n}`, startDate: '2026-01-01', productName: 'Pro', productCategory: 'BASE', billingPeriod: 'MONTHLY', phaseType: 'EVERGREEN', priceList: 'DEFAULT', planName: plan, state, sourceType: 'NATIVE', cancelledDate: state === 'CANCELLED' ? '2026-12-21' : null, chargedThroughDate: '2027-01-01', billingStartDate: '2026-01-01', billingEndDate: null, billCycleDayLocal: 1, quantity: 1, events: [], priceOverrides: null, prices: [], auditLogs: [] });
  const bundles = [{ accountId: 'acc-1', bundleId: 'bun-1', externalKey: 'bun-1', subscriptions: [sub(1, 'acc-1', 'pro-monthly', 'ACTIVE')], timeline: null, auditLogs: [] }, { accountId: 'acc-2', bundleId: 'bun-2', externalKey: 'bun-2', subscriptions: [sub(2, 'acc-2', 'pro-monthly', 'ACTIVE')], timeline: null, auditLogs: [] }];
  const invoice = (n, acc, amount, balance) => ({ amount, currency: 'EUR', status: 'COMMITTED', creditAdj: 0, refundAdj: 0, invoiceId: `inv-${n}`, invoiceDate: '2026-12-01', targetDate: '2026-12-01', invoiceNumber: String(n), balance, accountId: acc, bundleKeys: null, credits: null, items: [{ invoiceItemId: `item-${n}`, invoiceId: `inv-${n}`, accountId: acc, itemType: 'RECURRING', amount, currency: 'EUR', planName: 'pro-monthly', startDate: '2026-12-01', endDate: '2027-01-01' }], isParentInvoice: false, parentInvoiceId: null, parentAccountId: null, auditLogs: [] });
  const invoices = [invoice(1, 'acc-1', 29.95, 0), invoice(2, 'acc-2', 29.95, 29.95)];
  const tx = (n, pay, type, amount, status) => ({ transactionId: `tx-${n}`, transactionExternalKey: `tx-${n}`, paymentId: pay, paymentExternalKey: pay, transactionType: type, amount, currency: 'EUR', effectiveDate: '2026-12-01T10:00:00.000Z', processedAmount: amount, processedCurrency: 'EUR', status, gatewayErrorCode: status === 'SUCCESS' ? null : 'card_declined', gatewayErrorMsg: status === 'SUCCESS' ? null : 'Declined', firstPaymentReferenceId: null, secondPaymentReferenceId: null, properties: null, auditLogs: [] });
  const payments = [{ accountId: 'acc-1', paymentId: 'pay-1', paymentNumber: '1', paymentExternalKey: 'pay-1', authAmount: 0, capturedAmount: 0, purchasedAmount: 29.95, refundedAmount: 0, creditedAmount: 0, currency: 'EUR', paymentMethodId: 'pm-1', isAuthVoided: false, transactions: [tx(1, 'pay-1', 'PURCHASE', 29.95, 'SUCCESS')], paymentAttempts: null, auditLogs: [] }, { accountId: 'acc-2', paymentId: 'pay-2', paymentNumber: '2', paymentExternalKey: 'pay-2', authAmount: 0, capturedAmount: 0, purchasedAmount: 0, refundedAmount: 0, creditedAmount: 0, currency: 'EUR', paymentMethodId: 'pm-2', isAuthVoided: false, transactions: [tx(2, 'pay-2', 'PURCHASE', 29.95, 'PAYMENT_FAILURE')], paymentAttempts: null, auditLogs: [] }];
  const paymentMethods = [{ paymentMethodId: 'pm-1', externalKey: 'pm-1', accountId: 'acc-1', isDefault: true, pluginName: 'killbill-stripe', pluginInfo: null, auditLogs: [] }, { paymentMethodId: 'pm-2', externalKey: 'pm-2', accountId: 'acc-2', isDefault: true, pluginName: '__EXTERNAL_PAYMENT__', pluginInfo: null, auditLogs: [] }];
  const page = (req, all) => {
    const offset = Number(req.query.get('offset') || 0);
    const limit = Number(req.query.get('limit') || 100);
    return { headers: { 'x-killbill-pagination-currentoffset': String(offset), 'x-killbill-pagination-totalnbrecords': String(all.length) }, json: all.slice(offset, offset + limit) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}` || req.headers['x-killbill-apikey'] !== API_KEY || req.headers['x-killbill-apisecret'] !== API_SECRET) return { status: 401, json: { message: 'Authentication failed', className: 'javax.ws.rs.NotAuthorizedException' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const lists = { accounts, bundles, invoices, payments, paymentMethods };
    const m = req.path.match(/^\/1\.0\/kb\/(\w+)\/pagination$/);
    if (!m || !lists[m[1]]) return { status: 404, json: { message: 'Not found' } };
    if (m[1] === 'invoices' && req.query.get('withItems') !== 'true') return page(req, invoices.map(({ items, ...i }) => ({ ...i, items: [] })));
    return page(req, lists[m[1]]);
  };
  const advance = () => {
    payments[1].transactions.push(tx(3, 'pay-2', 'PURCHASE', 29.95, 'SUCCESS'));
    payments[1].purchasedAmount = 29.95;
    invoices[1].balance = 0;
    accounts[1].accountBalance = 0;
    bundles[1].subscriptions[0].state = 'CANCELLED';
    bundles[1].subscriptions[0].cancelledDate = '2026-12-21';
  };
  return { handler, user: USER, password: PASSWORD, apiKey: API_KEY, apiSecret: API_SECRET, advance };
};

module.exports = { createKillBillApi, ORIGIN };
