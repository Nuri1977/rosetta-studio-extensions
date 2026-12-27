'use strict';
// Code the Zabbix config cannot say on its own. Zabbix's JSON-RPC API answers
// errors with HTTP 200 and { error: { code, message, data } }, so every stream
// reads its records through zbxOk, which turns such an answer into an error
// instead of an empty list.

const zbxOk = (body) => {
  if (!body || body.error || !Array.isArray(body.result)) {
    const e = (body && body.error) || {};
    const text = e.data || e.message || 'no result in the answer';
    const error = new Error(`Zabbix answered: ${text}`);
    if (/not authori[sz]ed|session terminated|re-login|api token/i.test(text)) error.failureType = 'config_error';
    throw error;
  }
  return body.result;
};

module.exports = { zbxOk };
