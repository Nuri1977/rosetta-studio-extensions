'use strict';
// Code the Syncthing config cannot say on its own. Syncthing's statistics and
// connections come as objects keyed by device or folder ID, so toRows turns
// such an object into a list of rows, with the key in the named field.

const toRows = (map, keyName) => Object.entries(map || {}).map(([key, value]) => ({ ...(value || {}), [keyName]: key }));

module.exports = { toRows };
