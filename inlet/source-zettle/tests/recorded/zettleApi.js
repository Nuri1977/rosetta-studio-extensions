'use strict';
// Recorded Zettle answers for the tests, written by hand in the shape of
// Zettle's API documentation (developer.zettle.com: OAuth, Purchase, Product
// Library and Finance APIs); NOT captured from a real account. Every name in
// it is made up.
//
// The API key is traded at oauth.zettle.com/token (jwt-bearer grant) for a
// Bearer token. Purchases page with lastPurchaseHash; products and finance
// transactions are plain arrays, transactions with limit/offset between start
// and end. Errors are { developerMessage }; one 429 on the way. Times are near
// the test run.

const OAUTH = 'https://oauth.zettle.com';
const PURCHASE = 'https://purchase.izettle.com';
const PRODUCTS = 'https://products.izettle.com';
const FINANCE = 'https://finance.izettle.com';
const CLIENT = 'client-recorded-id';
const KEY = 'zettle-recorded-api-key';
const TOKEN = 'zettle-access-token';
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('Z', '+0000');
const uuid = (n) => `0000${n.toString(16)}`.slice(-4).padStart(8, 'a') + '-1111-11ef-8000-00000000abcd';

const createZettleApi = () => {
  const T0 = Math.floor((Date.now() - 2 * 24 * H) / H) * H;
  let calls = 0;
  const purchases = [];
  for (let k = 2400; k >= 1; k -= 1) purchases.push({ purchaseUUID: `pu${k}`, purchaseUUID1: uuid(k), purchaseNumber: k, globalPurchaseNumber: 50000 + k, timestamp: iso(T0 - k * 1800000), amount: 450 + k, vatAmount: 90, currency: 'SEK', country: 'SE', userId: 77, userDisplayName: 'Cafe Till', organizationId: 9001, refund: false, refunded: k % 50 === 0, refundedByPurchaseUUIDs1: [], products: [{ name: 'Latte', quantity: '1', unitPrice: 450 + k }], payments: [{ type: 'IZETTLE_CARD', amount: 450 + k }] });
  const products = [];
  for (let k = 1; k <= 24; k += 1) products.push({ uuid: uuid(9000 + k), name: `Item ${k}`, description: null, unitName: 'pcs', vatPercentage: '12.0', taxCode: null, category: k % 2 ? { uuid: uuid(8001), name: 'Drinks' } : null, variants: [{ uuid: uuid(7000 + k), name: '', price: { amount: 3500, currencyId: 'SEK' } }], online: null, created: iso(T0 - k * 24 * H), updated: iso(T0 - k * H), updatedBy: uuid(1) });
  const categories = [{ uuid: uuid(8001), name: 'Drinks', etag: 'e1', created: iso(T0 - 400 * H), updated: iso(T0 - 300 * H), updatedBy: uuid(1) }, { uuid: uuid(8002), name: 'Pastry', etag: 'e2', created: iso(T0 - 400 * H), updated: iso(T0 - 200 * H), updatedBy: uuid(1) }];
  const txs = [];
  for (let k = 1; k <= 2100; k += 1) txs.push({ timestamp: iso(T0 - k * 1800000), amount: k % 30 ? 500 + k : -20000, originatorTransactionType: k % 30 ? 'CARD_PAYMENT' : 'PAYOUT', originatingTransactionUuid: uuid(k) });
  const handler = (req) => {
    if (req.path === '/token') {
      const b = req.body || {};
      if (b.grant_type !== 'urn:ietf:params:oauth:grant-type:jwt-bearer' || b.client_id !== CLIENT || b.assertion !== KEY) return { status: 400, json: { error: 'invalid_grant', error_description: 'Invalid API key' } };
      return { json: { access_token: TOKEN, expires_in: 7200 } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'invalid_token', developerMessage: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { developerMessage: 'Rate limit exceeded' } };
    if (req.path === '/purchases/v2') {
      const from = Date.parse(req.query.get('startDate'));
      const rows = purchases.filter((p) => Date.parse(p.timestamp) >= from);
      const hash = req.query.get('lastPurchaseHash');
      const at = hash ? rows.findIndex((p) => `h-${p.purchaseUUID}` === hash) + 1 : 0;
      const page = rows.slice(at, at + Number(req.query.get('limit') || 1000));
      return { json: { purchases: page, firstPurchaseHash: page.length ? `h-${page[0].purchaseUUID}` : null, lastPurchaseHash: page.length ? `h-${page[page.length - 1].purchaseUUID}` : hash, linkUrls: [] } };
    }
    if (req.path === '/organizations/self/products/v2') return { json: products };
    if (req.path === '/organizations/self/categories/v2') return { json: { categories } };
    if (req.path === '/v2/accounts/liquid/transactions') {
      const s = Date.parse(req.query.get('start')); const e = Date.parse(req.query.get('end'));
      if (!(e > s)) return { status: 400, json: { developerMessage: 'end must be after start' } };
      const rows = txs.filter((t) => Date.parse(t.timestamp) >= s && Date.parse(t.timestamp) < e);
      const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 100);
      return { json: rows.slice(off, off + lim) };
    }
    return { status: 404, json: { developerMessage: 'Not found' } };
  };
  const advance = () => {
    purchases.push({ ...purchases[purchases.length - 1], purchaseUUID: 'pu-new', purchaseUUID1: uuid(60000), purchaseNumber: 2401, timestamp: iso(T0 + H) });
    txs.unshift({ timestamp: iso(T0 + H), amount: 999, originatorTransactionType: 'CARD_PAYMENT', originatingTransactionUuid: uuid(60000) });
  };
  return { client: CLIENT, key: KEY, start: new Date(T0 - 2000 * H).toISOString(), handler, advance };
};

module.exports = { createZettleApi, OAUTH, PURCHASE, PRODUCTS, FINANCE };
