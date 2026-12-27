'use strict';
// Code the Phorge config cannot say on its own. Conduit answers errors with
// HTTP 200 and an error_code, so conduit throws on one and otherwise gives
// the list of records in result.data.

const conduit = (response) => {
  if (!response || typeof response !== 'object') throw new Error('The answer is not from a Conduit API; check the address.');
  if (response.error_code) {
    const why = response.error_info || response.error_code;
    if (response.error_code === 'ERR-INVALID-AUTH') throw new Error(`Phorge refused the Conduit API token (${why}).`);
    throw new Error(`Phorge answered with an error: ${why}.`);
  }
  return (response.result && response.result.data) || [];
};

module.exports = { conduit };
