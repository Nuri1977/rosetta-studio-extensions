'use strict';
// Hooks of the Met Museum source: an object listed by the collection API can
// be gone when it is asked for (the API answers 404 for it), so the objects
// stream skips those instead of failing the sync.

exports.readObject = async function* readObject({ slice, send }) {
  const id = slice.parent && slice.parent.object_id;
  if (id === undefined || id === null) return;
  try {
    const res = await send({ path: `/public/collection/v1/objects/${id}` });
    if (res.body && res.body.objectID !== undefined) yield res.body;
  } catch (error) {
    if (error.status === 404) return;
    throw error;
  }
};
