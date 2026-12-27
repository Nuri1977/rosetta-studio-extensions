'use strict';
// Code the Bazaarvoice config cannot say on its own.
//
// bvResults: the Conversations API answers many errors (a wrong passkey, a
// bad filter) with HTTP 200, HasErrors true and an Errors list, so the
// streams read their records through bvResults, which turns such an answer
// into an error instead of an empty page. An access error is a settings
// problem.

const bvResults = (response) => {
  const errors = response && Array.isArray(response.Errors) ? response.Errors : [];
  if ((response && response.HasErrors) || errors.length) {
    const error = new Error(`Bazaarvoice answered: ${errors.map((e) => `${e.Message || 'error'}${e.Code ? ` (${e.Code})` : ''}`).join('; ') || 'an error'}`);
    if (errors.some((e) => /ACCESS_DENIED|PASSKEY|API_VERSION/i.test(`${e.Code}`))) error.failureType = 'config_error';
    throw error;
  }
  return (response && Array.isArray(response.Results) && response.Results) || [];
};

module.exports = { bvResults };
