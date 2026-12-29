'use strict';
// Hooks of the USGS Water Data source: the OGC API gives the next page as a
// link with rel "next" in its links list, which a config path cannot pick out.

exports.nextLink = (links) => {
  const next = (Array.isArray(links) ? links : []).find((l) => l && l.rel === 'next' && l.href);
  return next ? next.href : null;
};
