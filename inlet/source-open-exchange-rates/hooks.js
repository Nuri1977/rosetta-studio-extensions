'use strict';
// Code the Open Exchange Rates config cannot say on its own: the API answers
// rates and currencies as objects keyed by currency code ({ EUR: 0.91 }), and
// the core reads records from lists, so these turn each key into a record.

const rates = (body) => Object.entries((body && body.rates) || {}).map(([currency, rate]) => ({ currency, rate, base: body.base, timestamp: body.timestamp }));

const currencies = (body) => Object.entries(body || {}).map(([code, name]) => ({ code, name }));

module.exports = { rates, currencies };
