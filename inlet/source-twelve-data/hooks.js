'use strict';
// Code the Twelve Data config cannot say on its own. Twelve Data can answer an
// error inside a normal answer as { code, message, status: 'error' }, so every
// stream reads its records through tdOk, which turns such an answer into an
// error instead of an empty page. "No data is available" for a date range is
// not an error here: it means nothing new, so it reads as no records.

const tdOk = (response) => {
  if (response && response.status === 'error') {
    if (Number(response.code) === 400 && /no data is available/i.test(String(response.message || ''))) return { values: [], data: [] };
    const error = new Error(`Twelve Data answered: ${response.message || 'unknown error'}${response.code ? ` (code ${response.code})` : ''}`);
    if ([401, 403].includes(Number(response.code))) error.failureType = 'config_error';
    throw error;
  }
  return response || {};
};

module.exports = { tdOk };
