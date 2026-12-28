'use strict';
// Recorded Bundestag DIP API for the tests, written by hand in the shape of
// the documented API (search.dip.bundestag.de/api/v1: vorgang, drucksache,
// plenarprotokoll and person with f.aktualisiert.start, f.wahlperiode and
// cursor paging of 100, ApiKey sign-in); NOT captured from the real service.
// The records in it are made up.

const ORIGIN = 'https://search.dip.bundestag.de';
const P = '/api/v1';

const createBundestagDipApi = () => {
  const vorgang = Array.from({ length: 101 }, (_, i) => ({ id: String(320000 + i), typ: 'Vorgang', vorgangstyp: 'Gesetzgebung', titel: `Gesetz Nr. ${i}`, beratungsstand: 'Noch nicht beraten', wahlperiode: 21, datum: '2026-12-10', aktualisiert: `2026-12-${String(10 + (i % 10)).padStart(2, '0')}T10:00:00+01:00`, abstract: '', initiative: ['Bundesregierung'], sachgebiet: ['Wirtschaft'], deskriptor: [{ name: 'Steuer', typ: 'Sachbegriffe' }] }));
  const drucksache = [{ id: '280001', typ: 'Dokument', dokumentart: 'Drucksache', dokumentnummer: '21/1234', drucksachetyp: 'Gesetzentwurf', titel: 'Entwurf eines Gesetzes', wahlperiode: 21, herausgeber: 'BT', datum: '2026-12-11', aktualisiert: '2026-12-12T09:00:00+01:00', urheber: [{ bezeichnung: 'BRg', titel: 'Bundesregierung' }], fundstelle: { pdf_url: 'https://dserver.bundestag.de/btd/21/012/2101234.pdf' }, vorgangsbezug: [{ id: '320000', titel: 'Gesetz Nr. 0' }] }];
  const plenarprotokoll = [{ id: '5900', dokumentnummer: '21/50', titel: 'Protokoll der 50. Sitzung', wahlperiode: 21, herausgeber: 'BT', datum: '2026-12-17', aktualisiert: '2026-12-18T08:00:00+01:00', fundstelle: { pdf_url: 'https://dserver.bundestag.de/btp/21/21050.pdf' }, sitzungsbemerkung: '' }];
  const person = [{ id: '7001', nachname: 'Muster', vorname: 'Erika', titel: 'Erika Muster, MdB, SPD', typ: 'Person', wahlperiode: [20, 21], datum: '2026-12-01', aktualisiert: '2026-12-05T12:00:00+01:00', basisdatum: '2021-10-26' }];
  const sets = { vorgang, drucksache, plenarprotokoll, person };
  const handler = (req) => {
    if (req.headers.authorization !== 'ApiKey test-key') return { status: 401, json: { code: 401, message: 'Unauthorized: invalid API key' } };
    const list = sets[req.path.slice(P.length + 1)];
    if (!list) return { status: 404, json: { code: 404, message: 'Not found' } };
    const since = req.query.get('f.aktualisiert.start');
    if (since && Number.isNaN(Date.parse(since))) return { status: 400, json: { code: 400, message: 'Bad f.aktualisiert.start' } };
    const wp = req.query.get('f.wahlperiode');
    const all = list.filter((x) => (!since || Date.parse(x.aktualisiert) >= Date.parse(since)) && (!wp || [].concat(x.wahlperiode).includes(Number(wp))));
    const at = Number(req.query.get('cursor') || 0);
    const docs = all.slice(at, at + 100);
    return { json: { numFound: all.length, documents: docs, cursor: String(at + docs.length) } };
  };
  return { handler, advance: () => { drucksache.push({ ...drucksache[0], id: '280002', dokumentnummer: '21/1300', titel: 'Antrag', drucksachetyp: 'Antrag', aktualisiert: '2026-12-22T15:00:00+01:00' }); } };
};

module.exports = { createBundestagDipApi, ORIGIN };
