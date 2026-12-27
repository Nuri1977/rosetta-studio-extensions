'use strict';
// Code the Netdata config cannot say on its own. Netdata's charts and alerts
// come as objects keyed by chart ID or alert name, so toRows turns such an
// object into a list of rows, with the key in the named field.

const toRows = (map, keyName) => Object.entries(map || {}).map(([key, value]) => ({ ...(value || {}), [keyName]: key }));

module.exports = { toRows };
