'use strict';
// Code the INSEE Sirene config cannot say on its own.
//
// - readLegalUnits, readEstablishments: the Sirene API pages with a cursor
//   (curseur, then curseurSuivant until it stops changing) and answers HTTP 404
//   when a question finds nothing, which is normal on an incremental sync with
//   no changes. These read every page of the settings' query, add the change
//   time from where the read starts, treat a 404 as no records, and give each
//   record with its current period (the first in the list) as flat fields.

const since = (field, start) => (start ? `${field}:[${new Date(start).toISOString().slice(0, 19)} TO *]` : null);

const reader = ({ path, list, field, flat, query }) => async function* read({ config, start, send }) {
  const q = [config[query] ? `(${config[query]})` : null, since(field, start)].filter(Boolean).join(' AND ');
  let curseur = '*';
  for (;;) {
    let res;
    try {
      res = await send({ path, query: { q, nombre: 1000, curseur } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 404) return;
      throw error;
    }
    const body = res.body || {};
    for (const r of body[list] || []) yield flat(r);
    const next = body.header && body.header.curseurSuivant;
    if (!next || next === curseur) return;
    curseur = next;
  }
};

const legalUnit = (u) => {
  const p = (u.periodesUniteLegale || [])[0] || {};
  return { siren: u.siren, diffusion_status: u.statutDiffusionUniteLegale, created_on: u.dateCreationUniteLegale, acronym: u.sigleUniteLegale, staff_band: u.trancheEffectifsUniteLegale, staff_year: u.anneeEffectifsUniteLegale, company_category: u.categorieEntreprise, company_category_year: u.anneeCategorieEntreprise, last_processed: u.dateDernierTraitementUniteLegale, establishments_count: u.nombrePeriodesUniteLegale,
    name: p.denominationUniteLegale || [p.prenomUsuelUniteLegale, p.nomUniteLegale].filter(Boolean).join(' ') || null, state: p.etatAdministratifUniteLegale, legal_category: p.categorieJuridiqueUniteLegale, main_activity: p.activitePrincipaleUniteLegale, activity_nomenclature: p.nomenclatureActivitePrincipaleUniteLegale, head_office_nic: p.nicSiegeUniteLegale, social_economy: p.economieSocialeSolidaireUniteLegale, employer: p.caractereEmployeurUniteLegale, period_start: p.dateDebut, periods: u.periodesUniteLegale || [] };
};

const establishment = (e) => {
  const p = (e.periodesEtablissement || [])[0] || {};
  const a = e.adresseEtablissement || {};
  return { siret: e.siret, siren: e.siren, nic: e.nic, diffusion_status: e.statutDiffusionEtablissement, created_on: e.dateCreationEtablissement, staff_band: e.trancheEffectifsEtablissement, staff_year: e.anneeEffectifsEtablissement, is_head_office: e.etablissementSiege, last_processed: e.dateDernierTraitementEtablissement,
    legal_unit_name: e.uniteLegale && e.uniteLegale.denominationUniteLegale, state: p.etatAdministratifEtablissement, main_activity: p.activitePrincipaleEtablissement, activity_nomenclature: p.nomenclatureActivitePrincipaleEtablissement, sign: p.enseigne1Etablissement, trade_name: p.denominationUsuelleEtablissement, employer: p.caractereEmployeurEtablissement, period_start: p.dateDebut,
    street: [a.numeroVoieEtablissement, a.indiceRepetitionEtablissement, a.typeVoieEtablissement, a.libelleVoieEtablissement].filter(Boolean).join(' ') || null, postcode: a.codePostalEtablissement, city: a.libelleCommuneEtablissement, city_code: a.codeCommuneEtablissement, country: a.libellePaysEtrangerEtablissement || null, address: a, periods: e.periodesEtablissement || [] };
};

module.exports = {
  readLegalUnits: reader({ path: '/siren', list: 'unitesLegales', field: 'dateDernierTraitementUniteLegale', flat: legalUnit, query: 'legal_unit_query' }),
  readEstablishments: reader({ path: '/siret', list: 'etablissements', field: 'dateDernierTraitementEtablissement', flat: establishment, query: 'establishment_query' }),
};
