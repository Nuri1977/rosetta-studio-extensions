'use strict';
// Recorded e-conomic REST API for the tests, written by hand in the shape of
// e-conomic's REST API documentation (restdocs.e-conomic.com); NOT captured
// from a real agreement. Every name and number in it is made up.
//
// Two tokens (X-AppSecretToken and X-AgreementGrantToken headers) on
// https://restapi.e-conomic.com. Lists take pagesize and skippages and answer
// { collection, pagination: { skipPages, pageSize, results, firstPage,
// nextPage, lastPage }, self }; nextPage is left out on the last page. Errors
// are { message, errorCode, httpStatusCode }; one 429.

const ORIGIN = 'https://restapi.e-conomic.com';
const APP = 'recorded_app_secret';
const GRANT = 'recorded_agreement_grant';

const createEconomicApi = () => {
  let calls = 0;
  const lists = {
    customers: [
      { customerNumber: 1, name: 'Hansen ApS', currency: 'DKK', email: 'faktura@example.dk', address: 'Vestergade 1', city: 'Aarhus', zip: '8000', country: 'Denmark', corporateIdentificationNumber: '12345678', balance: 1250, dueAmount: 250, barred: false, customerGroup: { customerGroupNumber: 1 }, paymentTerms: { paymentTermsNumber: 1 }, vatZone: { vatZoneNumber: 1 }, lastUpdated: '2026-01-02T10:00:00Z' },
      { customerNumber: 2, name: 'Nordic AB', currency: 'SEK', barred: true, customerGroup: { customerGroupNumber: 2 }, paymentTerms: { paymentTermsNumber: 2 }, vatZone: { vatZoneNumber: 2 }, lastUpdated: '2026-01-03T10:00:00Z' },
    ],
    suppliers: [{ supplierNumber: 1, name: 'Papir A/S', currency: 'DKK', barred: false, supplierGroup: { supplierGroupNumber: 1 }, paymentTerms: { paymentTermsNumber: 1 }, vatZone: { vatZoneNumber: 1 } }],
    products: [{ productNumber: 'P-100', name: 'Consulting hour', costPrice: 0, recommendedPrice: 950, salesPrice: 900, barred: false, productGroup: { productGroupNumber: 1 }, unit: { unitNumber: 2 }, lastUpdated: '2026-01-04T10:00:00Z' }],
    'invoices/booked': [],
    accounts: [{ accountNumber: 1010, name: 'Sales', accountType: 'profitAndLoss', balance: -15000, debitCredit: 'credit', blockDirectEntries: false, vatAccount: { vatCode: 'U25' } }, { accountNumber: 5820, name: 'Bank', accountType: 'status', balance: 42000, debitCredit: 'debit', blockDirectEntries: false }],
  };
  const add = (k) => lists['invoices/booked'].push({ bookedInvoiceNumber: 20000 + k, date: '2026-01-06', dueDate: '2026-01-14', currency: 'DKK', exchangeRate: 100, netAmount: 1000, netAmountInBaseCurrency: 1000, grossAmount: 1250, grossAmountInBaseCurrency: 1250, vatAmount: 250, roundingAmount: 0, remainder: 1250, remainderInBaseCurrency: 1250, customer: { customerNumber: 1 }, recipient: { name: 'Hansen ApS' }, paymentTerms: { paymentTermsNumber: 1 }, notes: { heading: `Invoice ${k}` } });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers['x-appsecrettoken'] !== APP || req.headers['x-agreementgranttoken'] !== GRANT) return { status: 401, json: { message: 'Unauthorized', errorCode: 'E00500', httpStatusCode: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', httpStatusCode: 429 } };
    if (req.path === '/self') return { json: { agreementNumber: 123456, company: { name: 'Demo A/S' } } };
    const name = req.path.slice(1);
    const list = lists[name];
    if (!list) return { status: 404, json: { message: 'Not found', httpStatusCode: 404 } };
    const size = Number(req.query.get('pagesize') || 20);
    const skip = Number(req.query.get('skippages') || 0);
    const last = Math.max(0, Math.ceil(list.length / size) - 1);
    const at = (n) => `${ORIGIN}/${name}?skippages=${n}&pagesize=${size}`;
    const pagination = { skipPages: skip, pageSize: size, maxPageSizeAllowed: 1000, results: list.length, resultsWithoutFilter: list.length, firstPage: at(0), lastPage: at(last) };
    if (skip < last) pagination.nextPage = at(skip + 1);
    return { json: { collection: list.slice(skip * size, (skip + 1) * size), pagination, self: at(skip) } };
  };
  return { app: APP, grant: GRANT, handler, advance: () => add(215) };
};

module.exports = { createEconomicApi, ORIGIN };
