'use strict';
// Recorded ImageKit API v1 for the tests, written by hand in the shape of
// ImageKit's API documentation (imagekit.io/docs/api-reference); NOT captured
// from a real account. Every name and ID in it is made up.
//
// HTTP basic with the private key as user name. The media library lists files
// and folders with skip and limit. Errors are { message }.

const ORIGIN = 'https://api.imagekit.io';
const KEY = 'private_recorded';

const createImagekitApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const file = (k) => ({ type: 'file', fileId: `f${String(k).padStart(23, '0')}`, name: `img-${k}.png`, filePath: `/shop/img-${k}.png`, fileType: 'image', mime: 'image/png', url: `https://ik.imagekit.io/acme/shop/img-${k}.png`, thumbnail: `https://ik.imagekit.io/acme/tr:n-ik_ml_thumbnail/shop/img-${k}.png`, width: 800, height: 600, size: 2000 + k, hasAlpha: k % 2 === 0, isPrivateFile: false, isPublished: true, tags: k % 3 ? ['shop'] : null, customCoordinates: null, customMetadata: { sku: `S${k}` }, embeddedMetadata: { XResolution: 72 }, versionInfo: { id: 'v1', name: 'Version 1' }, AITags: null, createdAt: t(1 + (k % 25)), updatedAt: t(1 + (k % 25)) });
  const files = Array.from({ length: 101 }, (_, k) => file(k + 1));
  const folders = [{ type: 'folder', folderId: 'd1', name: 'shop', folderPath: '/shop', createdAt: t(1), updatedAt: t(1) }];
  const handler = (req) => {
    const auth = `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
    if (req.headers.authorization !== auth) return { status: 401, json: { message: 'Your request does not contain private API key.', help: 'For support kindly contact us at support@imagekit.io .' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    if (req.path === '/v1/files') {
      const skip = Number(req.query.get('skip') || 0); const lim = Number(req.query.get('limit') || 1000);
      const list = req.query.get('type') === 'folder' ? folders : files;
      return { json: list.slice(skip, skip + lim) };
    }
    if (req.path === '/v1/customMetadataFields') return { json: [{ id: 'm1', name: 'sku', label: 'SKU', schema: { type: 'Text', isValueRequired: false, maxLength: 20 } }] };
    if (req.path === '/v1/accounts/origins') return { json: [{ id: 'o1', name: 'S3 shop', type: 'S3', bucket: 'acme-shop', prefix: 'img', includeCanonicalHeader: false, baseUrlForCanonicalHeader: null }] };
    if (req.path === '/v1/accounts/url-endpoints') return { json: [{ id: 'u1', description: 'Default', urlPrefix: '', origins: ['o1'], urlRewriter: null }] };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { files.push(file(102)); folders.push({ ...folders[0], folderId: 'd2', name: 'blog', folderPath: '/blog' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createImagekitApi, ORIGIN };
