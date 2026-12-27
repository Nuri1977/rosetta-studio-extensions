'use strict';
// Code the TeamCity config cannot say on its own.
//
// - tcTime: TeamCity writes times as 'yyyyMMddTHHmmss+hhmm'
//   (20261001T080000+0000); this makes ISO time of them, so they load as
//   timestamps. Anything else gives null.
// - tcDate: the other way, for the sinceDate of a build locator (in UTC).

const tcTime = (value) => {
  const m = typeof value === 'string' && value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})([+-]\d{2})(\d{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${m[7]}:${m[8]}` : null;
};

const tcDate = (value) => {
  const ms = value ? Date.parse(value) : NaN;
  if (Number.isNaN(ms)) return '';
  return `${new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, '')}+0000`;
};

module.exports = { tcTime, tcDate };
