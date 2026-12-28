'use strict';
// Recorded INSEE Sirene API 3.11 for the tests, written by hand in the shape
// of the documented API (portail-api.insee.fr, Sirene 3.11: /informations,
// /siren and /siret with q, nombre and curseur, and the 404 answer when a
// question finds nothing); NOT captured from the real API. Every company,
// SIREN and address in it is made up.

const ORIGIN = 'https://api.insee.fr';
const KEY = 'demo-insee-key';
const P = '/api-sirene/3.11';
const unit = (siren, name, processed) => ({ siren, statutDiffusionUniteLegale: 'O', dateCreationUniteLegale: '2019-04-01', sigleUniteLegale: null, trancheEffectifsUniteLegale: '11', anneeEffectifsUniteLegale: '2023', categorieEntreprise: 'PME', anneeCategorieEntreprise: '2023', dateDernierTraitementUniteLegale: processed, nombrePeriodesUniteLegale: 2,
  periodesUniteLegale: [{ dateFin: null, dateDebut: '2024-01-01', etatAdministratifUniteLegale: 'A', denominationUniteLegale: name, categorieJuridiqueUniteLegale: '5710', activitePrincipaleUniteLegale: '62.01Z', nomenclatureActivitePrincipaleUniteLegale: 'NAFRev2', nicSiegeUniteLegale: '00015', economieSocialeSolidaireUniteLegale: 'N', caractereEmployeurUniteLegale: 'O' }, { dateFin: '2023-12-31', dateDebut: '2019-04-01', etatAdministratifUniteLegale: 'A', denominationUniteLegale: `${name} (old)` }] });
const site = (siren, nic, processed) => ({ siren, nic, siret: `${siren}${nic}`, statutDiffusionEtablissement: 'O', dateCreationEtablissement: '2019-04-01', trancheEffectifsEtablissement: '03', anneeEffectifsEtablissement: '2023', etablissementSiege: nic === '00015', dateDernierTraitementEtablissement: processed, uniteLegale: { denominationUniteLegale: `Demo ${siren}` },
  adresseEtablissement: { numeroVoieEtablissement: '12', typeVoieEtablissement: 'RUE', libelleVoieEtablissement: 'DE LA DEMO', codePostalEtablissement: '69002', libelleCommuneEtablissement: 'LYON', codeCommuneEtablissement: '69382' },
  periodesEtablissement: [{ dateFin: null, dateDebut: '2024-01-01', etatAdministratifEtablissement: 'A', activitePrincipaleEtablissement: '62.01Z', nomenclatureActivitePrincipaleEtablissement: 'NAFRev2', enseigne1Etablissement: null, denominationUsuelleEtablissement: null, caractereEmployeurEtablissement: 'O' }] });

const createInseeSireneApi = () => {
  let units = [unit('900000001', 'DEMO LOGICIEL', '2026-11-20T10:00:00.000'), unit('900000002', 'DEMO CONSEIL', '2026-12-05T03:12:45.000'), unit('900000003', 'DEMO DATA', '2026-12-12T03:00:00.000')];
  let sites = [site('900000001', '00015', '2026-11-20T10:00:00.000'), site('900000001', '00023', '2026-12-12T03:00:00.000')];
  const page = (req, list, key) => {
    const q = req.query.get('q');
    if (!q.startsWith('(')) return { status: 400, json: { header: { statut: 400, message: `bad q ${q}` } } };
    const m = q.match(/:\[(\S+) TO \*\]$/);
    const from = m ? m[1] : '';
    const all = list.filter((r) => r[`dateDernierTraitement${key === 'unitesLegales' ? 'UniteLegale' : 'Etablissement'}`] >= from);
    if (!all.length) return { status: 404, json: { header: { statut: 404, message: `Aucun élément trouvé pour q=${q}` } } };
    const at = req.query.get('curseur') === '*' ? 0 : Number(req.query.get('curseur').slice(1));
    const size = 2; // small pages, so the test pages
    const next = at + size < all.length ? `c${at + size}` : req.query.get('curseur');
    return { json: { header: { statut: 200, message: 'OK', total: all.length, debut: at, nombre: Math.min(size, all.length - at), curseur: req.query.get('curseur'), curseurSuivant: next }, [key]: all.slice(at, at + size) } };
  };
  const handler = (req) => {
    if (req.headers['x-insee-api-key-integration'] !== KEY) return { status: 401, json: { message: 'Invalid API key: the key is not valid for this API' } };
    if (req.path === `${P}/informations`) return { json: { etatService: 'UP', etatsDesServices: [{ Collection: 'Unités Légales', etatCollection: 'UP' }], versionService: '3.11.30', journalDesModifications: 'https://example.org', datesDernieresMisesAJourDesDonnees: [{ collection: 'Unités Légales', dateDerniereMiseADisposition: '2026-12-27T07:00:00.000', dateDernierTraitementMaximum: '2026-12-27T03:00:00.000', dateDernierTraitementDeMasse: '2026-01-01T00:00:00.000' }, { collection: 'Établissements', dateDerniereMiseADisposition: '2026-12-27T07:00:00.000', dateDernierTraitementMaximum: '2026-12-27T03:00:00.000', dateDernierTraitementDeMasse: '2026-01-01T00:00:00.000' }] } };
    if (req.path === `${P}/siren`) return page(req, units, 'unitesLegales');
    if (req.path === `${P}/siret`) return page(req, sites, 'etablissements');
    return { status: 404, json: { header: { statut: 404, message: 'Not found' } } };
  };
  return { handler, advance: () => { units = units.map((u) => (u.siren === '900000002' ? unit('900000002', 'DEMO CONSEIL ET DATA', '2026-12-20T03:00:00.000') : u)); units.push(unit('900000004', 'DEMO NOUVELLE', '2026-12-21T03:00:00.000')); sites = sites.filter((s) => s.nic !== '00023'); } };
};

module.exports = { createInseeSireneApi, ORIGIN, KEY };
