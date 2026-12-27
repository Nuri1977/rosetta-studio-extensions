'use strict';
// Code the changedetection.io config cannot say on its own: the API gives
// its lists as objects keyed by ID instead of arrays.
//
// - entries: { uuid: { ... } } -> [{ uuid, ... }], with last_error (false or
//   a message) kept only when it is a message.
// - history: { "unix time": "snapshot path" } for one watch (the parent
//   slice) -> [{ watch_uuid, changed_at, snapshot }].

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

exports.entries = (body) => (isObject(body) ? Object.entries(body) : [])
  .filter(([, v]) => isObject(v))
  .map(([uuid, v]) => ({ ...v, uuid, last_error: typeof v.last_error === 'string' && v.last_error ? v.last_error : null }));

exports.history = (body, scope) => (isObject(body) ? Object.entries(body) : [])
  .map(([time, snapshot]) => ({ watch_uuid: scope.slice.parent.uuid, changed_at: Number(time), snapshot: typeof snapshot === 'string' ? snapshot : null }));
