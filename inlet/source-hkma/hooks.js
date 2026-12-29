'use strict';
// Code the HKMA config cannot say on its own.
//
// - result: the HKMA Open API answers HTTP 200 even when it refuses a request,
//   with { header: { success, err_code, err_msg }, result: { datasize,
//   records } }. This gives the records, or stops the read with the API's
//   error text when success is false.

const result = (body) => {
  const header = (body && body.header) || {};
  if (header.success === false) throw new Error(`The HKMA API refused the request: ${header.err_msg || 'no reason given'} (${header.err_code || 'no code'})`);
  return (body && body.result && body.result.records) || [];
};

module.exports = { result };
