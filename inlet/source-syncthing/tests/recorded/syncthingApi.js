'use strict';
// Recorded Syncthing REST API for the tests, written by hand in the shape of
// Syncthing's REST API documentation (docs.syncthing.net/dev/rest.html); NOT
// captured from a real instance. Every name, path and device ID in it is made
// up.
//
// X-API-Key header. Config lists are arrays; statistics and connections are
// objects keyed by device or folder ID.

const ORIGIN = 'http://syncthing.example.com:8384';
const KEY = 'st-recorded';

const createSyncthingApi = () => {
  let calls = 0;
  const A = 'AAAAAAA-AAAAAAA-AAAAAAA-AAAAAAA-AAAAAAA-AAAAAAA-AAAAAAA-AAAAAAA';
  const B = 'BBBBBBB-BBBBBBB-BBBBBBB-BBBBBBB-BBBBBBB-BBBBBBB-BBBBBBB-BBBBBBB';
  const folder = (id, label) => ({ id, label, filesystemType: 'basic', path: `/data/${id}`, type: 'sendreceive', devices: [{ deviceID: A, introducedBy: '', encryptionPassword: '' }, { deviceID: B, introducedBy: '', encryptionPassword: '' }], rescanIntervalS: 3600, fsWatcherEnabled: true, ignorePerms: false, autoNormalize: true, paused: false, versioning: { type: '', params: {} } });
  const folders = [folder('docs-1', 'Documents'), folder('photo-2', 'Photos')];
  const devices = [A, B].map((id, i) => ({ deviceID: id, name: i ? 'laptop' : 'nas', addresses: ['dynamic'], compression: 'metadata', certName: '', introducer: false, skipIntroductionRemovals: false, introducedBy: '', paused: false, allowedNetworks: [], autoAcceptFolders: false, maxSendKbps: 0, maxRecvKbps: 0, ignoredFolders: [], maxRequestKiB: 0, untrusted: false, remoteGUIPort: 0 }));
  const status = (k) => ({ errors: 0, pullErrors: 0, globalBytes: 1000 * k, globalDeleted: 0, globalDirectories: 3, globalFiles: 10 * k, globalSymlinks: 0, globalTotalItems: 13, ignorePatterns: false, inSyncBytes: 900 * k, inSyncFiles: 9 * k, invalid: '', localBytes: 900 * k, localDeleted: 0, localDirectories: 3, localFiles: 9 * k, needBytes: 100 * k, needDeletes: 0, needFiles: k, receiveOnlyChangedFiles: 0, sequence: 40 + k, state: k === 2 ? 'syncing' : 'idle', stateChanged: '2026-12-20T10:00:00+01:00', version: 40 + k });
  const conn = { connected: true, paused: false, address: '192.0.2.5:22000', type: 'tcp-client', isLocal: true, crypto: 'TLS1.3-TLS_AES_128_GCM_SHA256', clientVersion: 'v1.29.0', startedAt: '2026-12-20T08:00:00+01:00', inBytesTotal: 5000, outBytesTotal: 7000 };
  const devStats = { [A]: { lastSeen: '1984-12-31T23:59:59Z', lastConnectionDurationS: 0 }, [B]: { lastSeen: '2026-12-20T10:00:00+01:00', lastConnectionDurationS: 1234.5 } };
  const folderStats = { 'docs-1': { lastFile: { at: '2026-12-20T09:00:00+01:00', filename: 'notes.txt', deleted: false }, lastScan: '2026-12-20T09:30:00+01:00' } };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, text: 'CSRF Error' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/rest/system/version') return { json: { arch: 'amd64', longVersion: 'syncthing v1.29.0', os: 'linux', version: 'v1.29.0' } };
    if (req.path === '/rest/config/folders') return { json: folders };
    if (req.path === '/rest/config/devices') return { json: devices };
    if (req.path === '/rest/db/status') { const i = folders.findIndex((f) => f.id === req.query.get('folder')); return i < 0 ? { status: 404, text: 'no such folder' } : { json: status(i + 1) }; }
    if (req.path === '/rest/system/connections') return { json: { connections: { [B]: conn }, total: { inBytesTotal: 5000, outBytesTotal: 7000 } } };
    if (req.path === '/rest/stats/device') return { json: devStats };
    if (req.path === '/rest/stats/folder') return { json: folderStats };
    return { status: 404, text: '404 page not found' };
  };
  const advance = () => { folders.push(folder('music-3', 'Music')); };
  return { handler, key: KEY, advance };
};

module.exports = { createSyncthingApi, ORIGIN };
