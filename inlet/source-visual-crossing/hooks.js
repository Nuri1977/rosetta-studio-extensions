'use strict';
// Code the Visual Crossing config cannot say on its own.
//
// - current: the Timeline answer keeps the current conditions in one object,
//   currentConditions, beside the place's resolved address, position and
//   time zone. This gives them as one record with those fields on it.

const current = (body) => {
  const c = body && body.currentConditions;
  if (!c) return [];
  return [{ ...c, resolvedAddress: body.resolvedAddress, latitude: body.latitude, longitude: body.longitude, timezone: body.timezone }];
};

module.exports = { current };
