// Node's util with getSystemErrorMessage, which Node 20 (the Node inside
// Studio's Electron) does not have yet. The Filesystem server only uses it
// to word an error message.
import * as util from 'node:util';
export * from 'node:util';
export default util;
export const getSystemErrorMessage =
  util.getSystemErrorMessage || ((errno) => { try { return util.getSystemErrorName(errno); } catch (e) { return `error ${errno}`; } });
