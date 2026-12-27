'use strict';
// Recorded Frigate HTTP API for the tests, written by hand in the shape of
// Frigate's API documentation (docs.frigate.video/integrations/api); NOT
// captured from a real NVR. Every camera, event and path in it is made up.
//
// No sign-in on the internal port. Cameras are an object keyed by name in
// /config; events and review items are lists, newest first, filtered by
// after and before (seconds).

const ORIGIN = 'http://frigate.example.com:5000';

const createFrigateApi = () => {
  let calls = 0;
  const s = (iso) => Date.parse(iso) / 1000;
  const cam = (enabled) => ({ enabled, detect: { enabled: true, width: 1280, height: 720, fps: 5 }, record: { enabled: true, retain: { days: 7 } }, snapshots: { enabled: true }, objects: { track: ['person', 'car'] }, zones: { driveway: { coordinates: '0,0,1,1' } }, review: { alerts: { labels: ['person'] } }, ffmpeg: { inputs: [{ path: 'rtsp://user:pw@cam/1', roles: ['detect'] }] } });
  const ev = (id, cam1, label, iso, end) => ({ id, camera: cam1, label, sub_label: null, start_time: s(iso), end_time: end ? s(end) : null, false_positive: false, zones: ['driveway'], thumbnail: 'AAAA', has_clip: true, has_snapshot: true, retain_indefinitely: false, plus_id: null, model_hash: 'abc', detector_type: 'cpu', model_type: 'ssd', data: { box: [0.1, 0.1, 0.2, 0.3], region: [0, 0, 0.5, 0.5], score: 0.8, top_score: 0.86, attributes: [], type: 'object' } });
  const events = [ev('1766224800.1-aa', 'front', 'person', '2026-12-20T10:00:00Z', '2026-12-20T10:00:30Z'), ev('1766138400.5-bb', 'back', 'car', '2026-12-19T10:00:00Z', '2026-12-19T10:01:00Z')];
  const rv = (id, cam1, iso) => ({ id, camera: cam1, start_time: s(iso), end_time: s(iso) + 30, has_been_reviewed: false, severity: 'alert', thumb_path: `/media/frigate/clips/review/thumb-${cam1}-${id}.webp`, data: { detections: ['x'], objects: ['person'], sub_labels: [], significant_motion_areas: [], zones: ['driveway'], audio: [] } });
  const reviews = [rv('r1', 'front', '2026-12-20T10:00:00Z')];
  const exportsList = [{ id: 'front_x1', camera: 'front', name: 'Delivery', date: s('2026-12-20T11:00:00Z'), video_path: '/media/frigate/exports/front_x1.mp4', thumb_path: '/media/frigate/clips/export/front_x1.webp', in_progress: false }];
  const cameras = { front: cam(true), back: cam(false) };
  const within = (req, list) => {
    const after = Number(req.query.get('after') || 0);
    const before = Number(req.query.get('before') || 1e12);
    return list.filter((e) => e.start_time >= after && e.start_time < before).sort((a, b) => b.start_time - a.start_time);
  };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'busy' } };
    if (req.path === '/api/stats') return { json: { service: { version: '0.15.0-abc', uptime: 3600, latest_version: '0.15.0', storage: {} }, cameras: {}, detectors: {}, detection_fps: 2.5 } };
    if (req.path === '/api/config') return { json: { mqtt: { enabled: false }, cameras } };
    if (req.path === '/api/events') return { json: within(req, events) };
    if (req.path === '/api/review') return { json: within(req, reviews) };
    if (req.path === '/api/exports') return { json: exportsList };
    return { status: 404, json: { success: false, message: 'Not found' } };
  };
  const advance = () => {
    events.unshift(ev('1766397600.2-cc', 'front', 'person', '2026-12-22T10:00:00Z', null));
    events[1].end_time = s('2026-12-20T10:00:45Z');
    reviews.unshift(rv('r2', 'back', '2026-12-22T10:00:00Z'));
  };
  return { handler, advance };
};

module.exports = { createFrigateApi, ORIGIN };
