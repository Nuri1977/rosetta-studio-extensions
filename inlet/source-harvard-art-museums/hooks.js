'use strict';
// Code the Harvard Art Museums config cannot say on its own. The API can
// answer an error that reached its search engine with HTTP 200 and
// { error, status } in the body, so every stream reads its records through
// hamOk, which turns such an answer into an error instead of an empty page.

const hamOk = (response) => {
  if (response && response.error) {
    const error = new Error(`Harvard Art Museums answered: ${response.error}${response.status ? ` (status ${response.status})` : ''}`);
    if ([401, 403].includes(Number(response.status))) error.failureType = 'config_error';
    throw error;
  }
  return response || {};
};

module.exports = { hamOk };
