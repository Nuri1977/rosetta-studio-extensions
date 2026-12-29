'use strict';
// Code the USAspending config cannot say on its own.
//
// The award search takes its filters as a nested JSON object, searches one
// group of award type codes at a time, and names its result fields by their
// display names, which differ a little between contracts and the other
// groups. usaCodes gives a group's codes, usaFields the fields to ask for, and
// usaFilters the filters for one time window: awards whose record changed in
// it (the window's end day included), with the agency and recipient filters
// when they are set.

const CODES = {
  contracts: ['A', 'B', 'C', 'D'],
  idvs: ['IDV_A', 'IDV_B', 'IDV_B_A', 'IDV_B_B', 'IDV_B_C', 'IDV_C', 'IDV_D', 'IDV_E'],
  grants: ['02', '03', '04', '05'],
  direct_payments: ['06', '10'],
  loans: ['07', '08'],
  other: ['09', '11', '-1'],
};
const group = (t) => String(t || 'contracts').trim().toLowerCase();
const usaCodes = (t) => CODES[group(t)] || null;
const usaFields = (t) => {
  const contract = ['contracts', 'idvs'].includes(group(t));
  return ['Award ID', 'Recipient Name', 'recipient_id', 'Award Amount', 'Total Outlays', 'Description', 'Start Date', 'End Date', 'Last Modified Date', 'Awarding Agency', 'Awarding Sub Agency', 'Funding Agency', contract ? 'Contract Award Type' : 'Award Type', 'Place of Performance State Code', ...(contract ? ['NAICS', 'PSC'] : ['CFDA Number'])];
};
const day = (t) => new Date(t).toISOString().slice(0, 10);
const usaFilters = (config, start, end) => {
  const c = config || {};
  const last = Math.max(Date.parse(start), Date.parse(end) - 1);
  const filters = { award_type_codes: usaCodes(c.award_type) || CODES.contracts, time_period: [{ start_date: day(start), end_date: day(last), date_type: 'last_modified_date' }] };
  if (String(c.agency || '').trim()) filters.agencies = [{ type: 'awarding', tier: 'toptier', name: String(c.agency).trim() }];
  if (String(c.recipient || '').trim()) filters.recipient_search_text = [String(c.recipient).trim()];
  return filters;
};

module.exports = { usaCodes, usaFields, usaFilters };
