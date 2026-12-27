'use strict';
// Recorded Bunny Stream answers for the tests, written by hand in the shape of
// bunny.net's Stream API documentation (docs.bunny.net/reference/video_list);
// NOT captured from a real library. Every name in it is made up.
//
// The library's API key goes in the AccessKey header, on
// video.bunnycdn.com/library/<id>/videos and /collections. Lists answer
// { totalItems, currentPage, itemsPerPage, items } and page with page and
// itemsPerPage. Errors are { Message }; one 429 on the way.

const ORIGIN = 'https://video.bunnycdn.com';
const KEY = 'bunny_stream_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().slice(0, 19);
const guid = (p, k) => `${p}${String(k).padStart(7, '0')}-1111-4222-8333-444455556666`;

const createBunnyStreamApi = () => {
  let calls = 0;
  const video = (k) => ({ videoLibraryId: 12345, guid: guid('v', k), title: `Clip ${k}.mp4`, dateUploaded: iso(T0 + k * H), views: k * 3, isPublic: false, length: 60 + k, status: k === 250 ? 3 : 4, framerate: 29.97, rotation: 0, width: 1920, height: 1080, availableResolutions: '360p,720p,1080p', thumbnailCount: 10, encodeProgress: k === 250 ? 40 : 100, storageSize: 1000000 + k, captions: [], hasMP4Fallback: true, collectionId: k % 2 ? guid('c', 1) : '', thumbnailFileName: 'thumbnail.jpg', averageWatchTime: 30, totalWatchTime: 90 * k, category: 'unknown', chapters: [], moments: [], metaTags: [] });
  const videos = [];
  for (let k = 1; k <= 250; k += 1) videos.push(video(k));
  const collections = [1, 2].map((k) => ({ videoLibraryId: 12345, guid: guid('c', k), name: `Course ${k}`, videoCount: k === 1 ? 125 : 0, totalSize: 125000000, previewVideoIds: guid('v', 1) }));
  const handler = (req) => {
    if (req.headers.accesskey !== KEY) return { status: 401, json: { Message: 'Authorization has been denied for this request.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Message: 'Too many requests' } };
    const m = req.path.match(/^\/library\/12345\/(videos|collections)$/);
    if (!m) return { status: 404, json: { Message: 'Not found' } };
    const rows = m[1] === 'videos' ? [...videos].reverse() : collections;
    const per = Number(req.query.get('itemsPerPage') || 100);
    const page = Number(req.query.get('page') || 1);
    return { json: { totalItems: rows.length, currentPage: page, itemsPerPage: per, items: rows.slice((page - 1) * per, page * per) } };
  };
  const advance = () => {
    videos[249] = { ...video(250), status: 4, encodeProgress: 100 };
    videos.push(video(251));
  };
  return { key: KEY, handler, advance };
};

module.exports = { createBunnyStreamApi, ORIGIN };
