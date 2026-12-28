'use strict';
// Recorded Riksdagen open data API for the tests, written by hand in the
// shape of the documented API (data.riksdagen.se: dokumentlista with doktyp,
// from, sort, sz and @nasta_sida, personlista and anforandelista with
// utformat=json); NOT captured from the real service. The rows in it are made
// up.

const ORIGIN = 'https://data.riksdagen.se';

const createRiksdagenApi = () => {
  const doc = (dok_id, doktyp, datum, titel) => ({ id: dok_id.toLowerCase(), dok_id, rm: '2025/26', beteckning: dok_id.slice(-3), typ: doktyp, subtyp: doktyp, doktyp, titel, undertitel: 'av Exempel (S)', datum, publicerad: `${datum} 10:15:00`, systemdatum: `${datum} 10:16:02`, organ: 'FiU', status: '', dokument_url_html: `//data.riksdagen.se/dokument/${dok_id}.html` });
  const docs = [doc('HD023001', 'mot', '2026-12-10', 'Om skatter'), doc('HD023002', 'mot', '2026-12-12', 'Om skolor'), doc('HD023003', 'mot', '2026-12-18', 'Om vägar'), doc('HD03100', 'prop', '2026-12-15', 'Budgetpropositionen')];
  const people = [{ intressent_id: '0123456789012', tilltalsnamn: 'Anna', efternamn: 'Exempel', fodd_ar: '1975', kon: 'kvinna', parti: 'S', valkrets: 'Stockholms län', status: 'Tjänstgörande riksdagsledamot', bild_url_192: 'https://data.riksdagen.se/filarkiv/bilder/ledamot/x_192.jpg' }];
  const speeches = [{ anforande_id: 'abc-1', dok_id: 'HC0910', anforande_nummer: '1', talare: 'Anna Exempel (S)', intressent_id: '0123456789012', parti: 'S', dok_datum: '2026-12-17', avsnittsrubrik: 'Om skatter', replik: 'N', systemdatum: '2026-12-17 18:00:00' }, { anforande_id: 'abc-2', dok_id: 'HC0910', anforande_nummer: '2', talare: 'Bo Prov (M)', intressent_id: '0987654321098', parti: 'M', dok_datum: '2026-12-17', avsnittsrubrik: 'Om skatter', replik: 'Y', systemdatum: '2026-12-17 18:00:00' }];
  const handler = (req) => {
    if (req.query.get('utformat') !== 'json') return { status: 200, text: '<?xml version="1.0"?><dokumentlista/>' };
    if (req.path === '/dokumentlista/') {
      const t = req.query.get('doktyp'); const from = req.query.get('from') || '';
      const list = docs.filter((d) => (!t || d.doktyp === t) && d.datum >= from);
      const sz = Number(req.query.get('sz') || 20); const p = Number(req.query.get('p') || 1); const size = Math.min(sz, 2);
      const pages = Math.max(1, Math.ceil(list.length / size));
      const q = new URLSearchParams(req.query); q.set('p', String(p + 1));
      const part = list.slice((p - 1) * size, p * size);
      return { json: { dokumentlista: { '@traffar': String(list.length), '@sidor': String(pages), '@sida': String(p), '@nasta_sida': p < pages ? `${ORIGIN}/dokumentlista/?${q}` : undefined, dokument: part.length === 1 ? part[0] : part.length ? part : undefined } } };
    }
    if (req.path === '/personlista/') return { json: { personlista: { '@hits': '1', person: people[0] } } };
    if (req.path === '/anforandelista/') return { json: { anforandelista: { '@antal': String(speeches.length), anforande: speeches.filter(() => req.query.get('rm') === '2025/26') } } };
    return { status: 404, text: 'Not found' };
  };
  return { handler, advance: () => { docs.push(doc('HD023004', 'mot', '2026-12-22', 'Om parker')); } };
};

module.exports = { createRiksdagenApi, ORIGIN };
