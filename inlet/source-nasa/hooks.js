'use strict';
// Code the NASA config cannot say on its own. The asteroid feed (NeoWs) gives
// its objects grouped under each date ({ near_earth_objects: { '2026-12-20':
// [...] } }), so neoRows flattens them to one record per object and close
// approach, with that approach as `approach`.

const neoRows = (response) => {
  const byDate = (response && response.near_earth_objects) || {};
  const rows = [];
  for (const date of Object.keys(byDate).sort()) {
    for (const neo of byDate[date] || []) {
      const approaches = (neo.close_approach_data || []).filter((a) => !a.close_approach_date || a.close_approach_date === date);
      for (const approach of approaches.length ? approaches : [{ close_approach_date: date }]) rows.push({ ...neo, approach });
    }
  }
  return rows;
};

module.exports = { neoRows };
