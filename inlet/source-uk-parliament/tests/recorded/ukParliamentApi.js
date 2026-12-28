'use strict';
// Recorded UK Parliament Members and Bills APIs for the tests, written by hand
// in the shape of the documented APIs (members-api.parliament.uk and
// bills-api.parliament.uk, their Swagger pages: Members/Search,
// Parties/GetActive and v1/Bills with Skip, Take and SortOrder); NOT captured
// from the real APIs. Every member, party and bill in it is made up.

const MEMBERS = 'https://members-api.parliament.uk';
const BILLS = 'https://bills-api.parliament.uk';
const member = (id, house, name, party) => ({ value: { id, nameListAs: name.split(' ').reverse().join(', '), nameDisplayAs: name, nameFullTitle: `${name} MP`, nameAddressAs: `Mx ${name.split(' ')[1]}`, latestParty: party, gender: 'F', latestHouseMembership: { membershipFrom: house === 1 ? `Demo Town ${id}` : 'Life peer', membershipFromId: id * 10, house, membershipStartDate: '2024-07-04T00:00:00', membershipEndDate: null, membershipEndReason: null, membershipStatus: { statusIsActive: true } }, thumbnailUrl: `https://members-api.parliament.uk/api/Members/${id}/Thumbnail` }, links: [] });
const red = { id: 15, name: 'Demo Labour', abbreviation: 'DLab', backgroundColour: 'd50000', foregroundColour: 'ffffff', isLordsMainParty: true, isLordsSpiritualParty: false, governmentType: 1, isIndependentParty: false };
const blue = { id: 4, name: 'Demo Conservative', abbreviation: 'DCon', backgroundColour: '0063ba', foregroundColour: 'ffffff', isLordsMainParty: true, isLordsSpiritualParty: false, governmentType: 2, isIndependentParty: false };
const bill = (billId, lastUpdate, stage = 'Second reading') => ({ billId, shortTitle: `Demo Bill ${billId}`, currentHouse: 'Commons', originatingHouse: 'Commons', lastUpdate, billWithdrawn: null, isDefeated: false, billTypeId: 1, introducedSessionId: 39, includedSessionIds: [39], isAct: false, currentStage: { id: billId * 100, stageId: 7, sessionId: 39, description: stage, abbreviation: '2R', house: 'Commons', stageSittings: [{ id: 1, stageId: 7, billStageId: billId * 100, billId, date: '2026-12-01T00:00:00' }], sortOrder: 2 } });

const createUkParliamentApi = () => {
  const members = { 1: Array.from({ length: 23 }, (_, i) => member(1000 + i, 1, `Alex Demo${i}`, i % 2 ? red : blue)), 2: [member(5000, 2, 'Sam Peer', red)] };
  let bills = [bill(3901, '2026-12-15T16:20:00.5'), bill(3902, '2026-12-11T09:00:00'), bill(3903, '2026-12-02T11:30:00'), bill(3800, '2026-10-01T10:00:00')];
  const members_ = (req) => {
    if (req.path === '/api/Members/Search') {
      const list = members[req.query.get('House')] || [...members[1], ...members[2]];
      const skip = Number(req.query.get('skip') || 0); const take = Math.min(20, Number(req.query.get('take') || 20));
      return { json: { items: list.slice(skip, skip + take), totalResults: list.length, resultContext: 'Demo', skip, take, links: [] } };
    }
    const m = req.path.match(/^\/api\/Parties\/GetActive\/(1|2)$/);
    if (m) return { json: { items: (m[1] === '1' ? [red, blue] : [red]).map((value) => ({ value, links: [] })), totalResults: 2 } };
    return { status: 404, json: { type: 'about:blank', title: 'Not Found', status: 404 } };
  };
  const bills_ = (req) => {
    if (req.path !== '/api/v1/Bills' || req.query.get('SortOrder') !== 'DateUpdatedDescending') return { status: 400, json: { title: 'Bad request', status: 400 } };
    const skip = Number(req.query.get('Skip')); const take = Number(req.query.get('Take'));
    const list = [...bills].sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate));
    return { json: { items: list.slice(skip, skip + take), totalResults: list.length, itemsPerPage: take } };
  };
  return { members: members_, bills: bills_, advance: () => { bills = bills.map((b) => (b.billId === 3903 ? bill(3903, '2026-12-20T14:00:00', 'Committee stage') : b)); bills.push(bill(3904, '2026-12-21T10:00:00', 'First reading')); } };
};

module.exports = { createUkParliamentApi, MEMBERS, BILLS };
