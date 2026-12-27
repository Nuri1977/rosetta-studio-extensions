'use strict';
// Recorded SABnzbd API for the tests, written by hand in the shape of the
// SABnzbd API documentation (sabnzbd.org/wiki/configuration/api); NOT
// captured from a real server. Every name and ID in it is made up.
//
// One endpoint, /api, with mode, output=json and apikey. A wrong key gets a
// 200 answer with status false and an error. History and queue page with
// start and limit; history comes newest first with completed in Unix seconds.

const ORIGIN = 'https://sab.example.com';
const KEY = 'sab_recorded';

const createSabnzbdApi = () => {
  let calls = 0;
  const base = Date.parse('2026-10-01T08:00:00Z') / 1000;
  const slot = (k) => ({ nzo_id: `SABnzbd_nzo_${k}`, name: `Show.S01E${k}`, nzb_name: `Show.S01E${k}.nzb`, category: 'tv', pp: 'D', script: 'None', status: k === 7 ? 'Failed' : 'Completed', fail_message: k === 7 ? 'Out of retention' : '', bytes: 1000000 * k, size: `${k}.0 MB`, completed: base + k * 60, download_time: 30, postproc_time: 5, storage: `/downloads/tv/Show.S01E${k}`, path: `/incomplete/Show.S01E${k}`, url: '', completeness: 0, retry: 0, stage_log: [{ name: 'Download', actions: ['Downloaded in 30 seconds'] }] });
  const history = Array.from({ length: 101 }, (_, k) => slot(k + 1));
  const queue = [{ nzo_id: 'SABnzbd_nzo_q1', index: 0, filename: 'Film.2026', status: 'Downloading', cat: 'movies', priority: 'Normal', script: 'None', mb: '4096.00', mbleft: '1024.00', percentage: '75', timeleft: '0:05:00', avg_age: '2d', password: 'secret', labels: [] }];
  const warnings = [{ text: 'Server news.example.net will be ignored for 10 minutes', type: 'WARNING', time: base + 30 }];
  const handler = (req) => {
    const mode = req.query.get('mode');
    if (req.path !== '/api') return { status: 404, text: 'Not found' };
    if (req.query.get('apikey') !== KEY) return { json: { status: false, error: 'API Key Incorrect' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const s = Number(req.query.get('start') || 0); const l = Number(req.query.get('limit') || 0) || 1000;
    if (mode === 'queue') return { json: { queue: { version: '4.4.1', status: 'Downloading', noofslots: queue.length, slots: queue.slice(s, s + l) } } };
    if (mode === 'history') { const rows = [...history].reverse(); return { json: { history: { noofslots: rows.length, total_size: '5 GB', slots: rows.slice(s, s + l) } } }; }
    if (mode === 'server_stats') return { json: { total: 5000000000, month: 400000000, week: 100000000, day: 1000000, servers: { 'news.example.net': { total: 5000000000, daily: {} } } } };
    if (mode === 'warnings') return { json: { warnings } };
    return { json: { status: false, error: 'not implemented' } };
  };
  const advance = () => { history.push(slot(102)); warnings.push({ text: 'Disk almost full', type: 'WARNING', time: base + 9000 }); };
  return { handler, key: KEY, advance };
};

module.exports = { createSabnzbdApi, ORIGIN };
