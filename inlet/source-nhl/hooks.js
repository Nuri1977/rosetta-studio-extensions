'use strict';
// Code the NHL config cannot say on its own.
//
// - roster(body): a team's roster comes as three lists (forwards, defensemen,
//   goalies); this joins them, with the list each player came from as `group`.

const roster = (body) => ['forwards', 'defensemen', 'goalies'].flatMap((group) => (body && Array.isArray(body[group]) ? body[group].map((p) => ({ ...p, group })) : []));

module.exports = { roster };
