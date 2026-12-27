'use strict';
// Code the Technitium DNS config cannot say on its own. Technitium's HTTP API
// answers errors with HTTP 200 and { status: 'error' | 'invalid-token',
// errorMessage }, so every stream reads its records through techOk, which
// turns such an answer into an error instead of an empty list.

const techOk = (body) => {
  if (!body || body.status !== 'ok') {
    const status = body && body.status;
    const error = new Error(status === 'invalid-token' ? 'Technitium DNS refused the API token; make a new one from your user menu → Create API Token.' : `Technitium DNS answered: ${(body && body.errorMessage) || status || 'no answer'}`);
    if (status === 'invalid-token') error.failureType = 'config_error';
    throw error;
  }
  return body.response || {};
};

module.exports = { techOk };
