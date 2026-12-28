'use strict';
// Recorded Sessionize API for the tests, written by hand in the shape of
// Sessionize's API / Embed documentation (sessionize.com/playground); NOT
// captured from a real event. Every name in it is made up.
//
// No sign-in: the endpoint ID in the path is the key. /view/All answers
// { sessions, speakers, questions, categories, rooms }; an unknown ID gets 404.

const ORIGIN = 'https://sessionize.com';
const ID = 'abcd1234';

const createSessionizeApi = () => {
  const speakers = [];
  for (let k = 1; k <= 12; k += 1) speakers.push({ id: `0000000${k}-aaaa-bbbb-cccc-000000000000`, firstName: `Ana${k}`, lastName: 'Speaker', fullName: `Ana${k} Speaker`, bio: 'Data engineer', tagLine: 'Engineer at Example', profilePicture: null, isTopSpeaker: k === 1, links: [{ title: 'Blog', url: 'https://example.com', linkType: 'Blog' }], sessions: [100 + k], categoryItems: [11], questionAnswers: [] });
  const sessions = [];
  const add = (k) => sessions.push({ id: String(100 + k), title: `Talk ${k}`, description: 'About data', startsAt: '2027-05-20T09:00:00', endsAt: '2027-05-20T09:45:00', isServiceSession: false, isPlenumSession: k === 1, speakers: [speakers[(k - 1) % 12].id], categoryItems: [11], questionAnswers: [{ questionId: 21, answerValue: 'Beginner' }], roomId: k % 2 ? 31 : 32, liveUrl: null, recordingUrl: null, status: 'Accepted', isInformed: true, isConfirmed: true });
  for (let k = 1; k <= 14; k += 1) add(k);
  sessions.push({ id: 'b2c3-lunch', title: 'Lunch', description: null, startsAt: '2027-05-20T12:00:00', endsAt: '2027-05-20T13:00:00', isServiceSession: true, isPlenumSession: true, speakers: [], categoryItems: [], questionAnswers: [], roomId: 31, liveUrl: null, recordingUrl: null, status: null, isInformed: false, isConfirmed: false });
  const rooms = [{ id: 31, name: 'Hall A', sort: 1 }, { id: 32, name: 'Hall B', sort: 2 }];
  const categories = [{ id: 10, title: 'Level', items: [{ id: 11, name: 'Intermediate', sort: 1 }], sort: 1, type: 'session' }];
  const questions = [{ id: 21, question: 'Audience level', questionType: 'Short_Text', sort: 1 }];
  const handler = (req) => {
    if (req.path !== `/api/v2/${ID}/view/All`) return { status: 404, text: 'Not Found' };
    return { json: { sessions, speakers, questions, categories, rooms } };
  };
  return { id: ID, handler, advance: () => { add(15); speakers[0].tagLine = 'Staff engineer at Example'; } };
};

module.exports = { createSessionizeApi, ORIGIN };
