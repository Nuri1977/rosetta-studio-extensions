'use strict';
// Code the Navidrome config cannot say on its own. The Subsonic API signs in
// with a salted MD5 token in the query (subsonicAuth) and answers errors with
// HTTP 200 and status "failed" (subError, and sub, which also finds the list
// inside the answer). artists flattens getArtists, which groups artists by
// their first letter.

const crypto = require('node:crypto');

const subsonicAuth = (scope) => {
  const salt = crypto.randomBytes(6).toString('hex');
  const password = String(scope.config.password || '');
  return {
    query: {
      u: String(scope.config.username || '').trim(),
      t: crypto.createHash('md5').update(password + salt).digest('hex'),
      s: salt,
      v: '1.16.1',
      c: 'rosetta-inlet',
      f: 'json',
    },
  };
};

const root = (response) => (response && response['subsonic-response']) || null;

const subError = (response) => {
  const r = root(response);
  if (!r) return 'The answer is not from a Subsonic API; check the address.';
  if (r.status === 'ok') return null;
  const e = r.error || {};
  if (e.code === 40 || e.code === 41) return `Navidrome refused the username and password (${e.message || 'wrong username or password'}).`;
  return `Navidrome answered with an error: ${e.message || 'unknown'} (code ${e.code ?? '?'}).`;
};

const sub = (response, path) => {
  const message = subError(response);
  if (message) throw new Error(message);
  const value = String(path).split('.').reduce((o, k) => (o == null ? o : o[k]), root(response));
  return value == null ? [] : [].concat(value);
};

const artists = (response) => sub(response, 'artists.index').flatMap((group) => [].concat(group.artist || []));

module.exports = { subsonicAuth, subError, sub, artists };
