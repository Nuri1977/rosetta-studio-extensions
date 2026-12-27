'use strict';
// Code the ntfy config cannot say on its own. Polling a topic
// (GET /<topic>/json?poll=1) answers with newline-delimited JSON, one event
// per line, not one JSON document, so the messages stream reads its records
// through parseMessages. Only "message" events are kept (not keepalive or
// open events).

const parseMessages = (body) => {
  if (body === null || body === undefined || body === '') return [];
  const lines = typeof body === 'string' ? body.split('\n') : [].concat(body).map((event) => JSON.stringify(event));
  const out = [];
  for (const line of lines) {
    const text = line.trim();
    if (!text) continue; // eslint-disable-line no-continue
    let event;
    try {
      event = JSON.parse(text);
    } catch (error) {
      throw new Error(`ntfy answered a line that is not JSON: ${text.slice(0, 120)}`);
    }
    if (event.event === undefined || event.event === 'message') out.push(event);
  }
  return out;
};

module.exports = { parseMessages };
