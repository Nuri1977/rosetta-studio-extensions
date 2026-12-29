'use strict';
// Code the Hyperliquid config cannot say on its own.
//
// - perps(body): metaAndAssetCtxs answers with two lists side by side,
//   [ { universe: [...] }, [ctx, ...] ], where the n-th figures belong to the
//   n-th market; this puts each market and its figures in one record.

const perps = (body) => {
  if (!Array.isArray(body) || !body[0] || !Array.isArray(body[0].universe)) return [];
  const ctxs = Array.isArray(body[1]) ? body[1] : [];
  return body[0].universe.map((u, i) => ({ ...(ctxs[i] || {}), ...u }));
};

module.exports = { perps };
