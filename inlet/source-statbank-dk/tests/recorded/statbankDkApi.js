'use strict';
// Recorded Statistics Denmark StatBank API for the tests, written by hand in
// the shape of the documented API (api.statbank.dk/v1: subjects, tables,
// tableinfo/{id} and data/{id}/BULK with variable=* and valuePresentation);
// NOT captured from the real service. The figures in it are made up.

const ORIGIN = 'https://api.statbank.dk';
const P = '/v1';

const createStatbankDkApi = () => {
  const tables = [{ id: 'FOLK1A', text: 'Population on the first day of the quarter', unit: 'Number', updated: '2026-11-11T08:00:00', firstPeriod: '2008Q1', latestPeriod: '2026Q4', active: true, variables: ['region', 'sex', 'time'] }, { id: 'PRIS111', text: 'Consumer price index', unit: 'Index', updated: '2026-12-10T08:00:00', firstPeriod: '2001M01', latestPeriod: '2026M11', active: true, variables: ['commodity group', 'unit', 'time'] }];
  let rows = ['000;TOT;2026K3;5992734', '000;TOT;2026K4;6001008', '101;TOT;2026K3;667099', '101;TOT;2026K4;..'];
  const subjects = [{ id: '02', description: 'Population and elections', active: true, hasSubjects: true, subjects: [{ id: '2401', description: 'Population figures', active: true, hasSubjects: false, subjects: [] }] }];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (op === '/subjects') return { json: subjects };
    if (op === '/tables') return { json: tables };
    if (op === '/tableinfo/FOLK1A') return { json: { id: 'FOLK1A', text: tables[0].text, variables: [{ id: 'OMRÅDE', text: 'region' }, { id: 'KØN', text: 'sex' }, { id: 'Tid', text: 'time', time: true }] } };
    if (op === '/data/FOLK1A/BULK') {
      if (req.query.get('OMRÅDE') !== '*' || req.query.get('KØN') !== '*' || req.query.get('Tid') !== '*') return { status: 400, json: { errorTypeCode: 'EXTRACT-NOTALLOWED', message: 'Every variable must be given' } };
      return { text: `\uFEFFOMRÅDE;KØN;TID;INDHOLD\n${rows.join('\n')}\n` };
    }
    if (op.startsWith('/tableinfo/') || op.startsWith('/data/')) return { status: 400, json: { errorTypeCode: 'TABLE-NOTFOUND', message: `Table ${op.split('/')[2]} not found` } };
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { tables[0].updated = '2026-12-22T08:00:00'; rows = rows.map((r) => r.replace('101;TOT;2026K4;..', '101;TOT;2026K4;668210')); } };
};

module.exports = { createStatbankDkApi, ORIGIN };
