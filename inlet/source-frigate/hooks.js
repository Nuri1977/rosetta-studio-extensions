'use strict';
// Code the Frigate config cannot say on its own. Frigate's cameras
// come as an object keyed by camera name, so toRows turns such an
// object into a list of rows, with the key in the named field.

const toRows = (map, keyName) => Object.entries(map || {}).map(([key, value]) => ({ ...(value || {}), [keyName]: key }));

module.exports = { toRows };
