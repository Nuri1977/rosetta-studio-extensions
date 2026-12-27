'use strict';
// Recorded Shift4Shop REST API for the tests, written by hand in the shape of
// Shift4Shop's API documentation (apirest.3dcart.com, v2); NOT captured from a
// real store. Every name in it is made up.
//
// Three headers sign in: SecureURL (the store's address), PrivateKey (the
// app's key) and Token (the store's token for the app). Lists answer a plain
// array and take limit and offset. Errors are a list of { Key, Message }, which the core cannot read, so the source
// says 'unauthorized' in their place.

const ORIGIN = 'https://apirest.3dcart.com';
const STORE = 'https://mystore.3dcartstores.com';
const KEY = 's4s_recorded_private_key';
const TOKEN = 's4s_recorded_token';
const local = (t) => new Date(t).toISOString().slice(0, 19);
const T0 = Date.UTC(2026, 0, 1);

const createShift4ShopApi = () => {
  let calls = 0;
  const data = { Orders: [], Products: [], Customers: [], Categories: [], OrderStatus: [] };
  const addOrder = (k) => data.Orders.push({ OrderID: 10000 + k, InvoiceNumberPrefix: 'AB-', InvoiceNumber: 1000 + k, OrderDate: local(T0 + k * 3600000), OrderStatusID: k % 7 ? 4 : 1, LastUpdate: local(T0 + k * 3600000 + 60000), CustomerID: 300 + (k % 90), OrderAmount: 20 + k, SalesTax: 1.5, OrderDiscount: 0, BillingEmail: `buyer${k % 90}@example.com`, BillingCountry: 'US', CardType: 'Visa', OrderItemList: [{ ItemID: 'SKU1', ItemQuantity: 1, ItemUnitPrice: 20 + k }], ShipmentList: [{ ShipmentID: 1, ShipmentMethodName: 'Ground' }] });
  for (let k = 0; k < 450; k += 1) addOrder(k);
  for (let k = 0; k < 60; k += 1) data.Products.push({ SKUInfo: { CatalogID: 500 + k, SKU: `SKU${k}`, Name: `Product ${k}`, Cost: 5, Price: 20 + k, RetailPrice: 25 + k, SalePrice: 0, OnSale: false, Stock: 10 + k }, MFGID: 1, Hide: k === 59, CategoryList: [{ CategoryID: 1 + (k % 3) }], LastUpdate: local(T0) });
  for (let k = 0; k < 90; k += 1) data.Customers.push({ CustomerID: 300 + k, Email: `buyer${k}@example.com`, BillingFirstName: 'Buyer', BillingLastName: `${k}`, BillingCompany: k % 3 ? '' : `Firm ${k}`, BillingCountry: 'US', CustomerGroupID: 0, Enabled: true, LastUpdate: local(T0) });
  data.Categories = [1, 2, 3].map((k) => ({ CategoryID: k, CategoryName: `Category ${k}`, CategoryParent: k === 3 ? 1 : 0, Hide: false, Sorting: k }));
  data.OrderStatus = [[1, 'New'], [4, 'Shipped'], [5, 'Cancelled']].map(([id, name], i) => ({ OrderStatusID: id, StatusDefinition: name, Visible: true, Sorting: i }));
  const handler = (req) => {
    if (req.headers.secureurl !== STORE || req.headers.privatekey !== KEY || req.headers.token !== TOKEN) return { status: 401, json: [{ Key: 'Error', Message: 'Unauthorized: invalid token' }] };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: [{ Key: 'Error', Message: 'Too many requests' }] };
    const name = req.path.replace('/3dCartWebAPI/v2/', '');
    if (!data[name]) return { status: 404, json: [{ Key: 'Error', Message: 'Not found' }] };
    const offset = Number(req.query.get('offset') || 0);
    const limit = Math.min(Number(req.query.get('limit') || 50), name === 'Orders' ? 300 : 200);
    return { json: data[name].slice(offset, offset + limit) };
  };
  return { store: STORE, key: KEY, token: TOKEN, handler, advance: () => { addOrder(450); data.Orders[9].OrderStatusID = 5; } };
};

module.exports = { createShift4ShopApi, ORIGIN };
