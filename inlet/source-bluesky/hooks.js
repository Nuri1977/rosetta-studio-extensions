'use strict';
// Code the Bluesky config cannot say on its own.
//
// - oldestFeedTime: an author feed comes newest first; this gives the time of
//   its last item (the repost time for a repost), so paging stops once the
//   feed is older than where the read starts.

const oldestFeedTime = (feed) => {
  const last = Array.isArray(feed) && feed.length ? feed[feed.length - 1] : null;
  if (!last) return '';
  return (last.reason && last.reason.indexedAt) || (last.post && last.post.indexedAt) || '';
};

module.exports = { oldestFeedTime };
