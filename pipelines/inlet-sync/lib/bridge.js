'use strict';
// Calls an action of an installed extension through Studio's pipeline step
// bridge: STUDIO_BRIDGE_URL and STUDIO_BRIDGE_TOKEN are set by Studio for
// each local run. The answer is NDJSON: log lines, then one result line.
const http = require('node:http');

const callAction = (extensionId, action, params, { env = process.env, onLog = () => {} } = {}) => new Promise((resolve, reject) => {
  if (!env.STUDIO_BRIDGE_URL || !env.STUDIO_BRIDGE_TOKEN) {
    reject(new Error('This step runs only from Rosetta Studio (the pipeline step bridge is not available)'));
    return;
  }
  const url = new URL(`/v1/actions/${encodeURIComponent(extensionId)}/${encodeURIComponent(action)}`, env.STUDIO_BRIDGE_URL);
  if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') {
    reject(new Error('The pipeline step bridge must be on this computer'));
    return;
  }
  const body = JSON.stringify(params || {});
  const req = http.request(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.STUDIO_BRIDGE_TOKEN}`, 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) },
  }, (res) => {
    let buffer = '';
    let result = null;
    res.setEncoding('utf8');
    const handle = (text) => {
      if (!text) return;
      let message;
      try { message = JSON.parse(text); } catch { message = { type: 'log', line: text }; }
      if (res.statusCode !== 200) result = { ok: false, error: message.error || text };
      else if (message.type === 'log') onLog(message.line);
      else if (message.type === 'result') result = message;
    };
    res.on('data', (chunk) => {
      buffer += chunk;
      let at = buffer.indexOf('\n');
      while (at >= 0) {
        handle(buffer.slice(0, at).trim());
        buffer = buffer.slice(at + 1);
        at = buffer.indexOf('\n');
      }
    });
    res.on('end', () => {
      handle(buffer.trim());
      if (!result) reject(new Error(`The bridge answered ${res.statusCode} with no result`));
      else if (!result.ok) reject(new Error(result.error));
      else resolve(result.result);
    });
  });
  req.on('error', (error) => reject(new Error(`Could not reach the pipeline step bridge: ${error.message}`)));
  req.end(body);
});

module.exports = { callAction };
