'use strict';
// Code the Transport for London config cannot say on its own.
//
// - statuses: each line lists its statuses (usually one, more when parts of
//   it differ); this makes one record per line and status, numbered in order.
// - bikePoints: a docking station keeps its counts as text in a list of
//   { key, value } pairs (additionalProperties); this picks them out.

const list = (v) => (Array.isArray(v) ? v : []);
const num = (v) => (v === undefined || v === null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const bool = (v) => (v === undefined || v === null || v === '' ? null : String(v).toLowerCase() === 'true');

const statuses = (body) => list(body).flatMap((line) => list(line.lineStatuses).map((s, position) => {
  const now = list(s.validityPeriods).find((p) => p.isNow) || list(s.validityPeriods)[0] || {};
  const d = s.disruption || {};
  return {
    line_id: line.id, line_name: line.name, mode_name: line.modeName, position,
    status_severity: s.statusSeverity, status_severity_description: s.statusSeverityDescription, reason: s.reason ?? null,
    valid_from: now.fromDate ?? null, valid_to: now.toDate ?? null,
    disruption_category: d.category ?? null, disruption_description: d.description ?? null, closure_text: d.closureText ?? null,
  };
}));

const bikePoints = (body) => list(body).map((b) => {
  const p = Object.fromEntries(list(b.additionalProperties).map((x) => [x.key, x.value]));
  return {
    id: b.id, name: b.commonName, terminal_name: p.TerminalName ?? null, lat: b.lat, lon: b.lon,
    installed: bool(p.Installed), locked: bool(p.Locked), temporary: bool(p.Temporary),
    bikes: num(p.NbBikes), standard_bikes: num(p.NbStandardBikes), e_bikes: num(p.NbEBikes), empty_docks: num(p.NbEmptyDocks), docks: num(p.NbDocks),
  };
});

module.exports = { statuses, bikePoints };
