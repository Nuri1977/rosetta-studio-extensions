'use strict';
// Recorded ChEMBL web services for the tests, written by hand in the shape of
// their documentation (chembl.gitbook.io/chembl-interface-documentation/
// web-services and the API's own schema at /chembl/api/data/spore); NOT
// captured from the real API. Every id, molecule and value in it is made up.
//
// No key. /<resource>.json answers { page_meta: { limit, offset, next,
// previous, total_count }, <resources>: [...] }, where next is a path from the
// host root or null. Many numbers come as text ("12.5"). /status.json answers
// the release.

const ORIGIN = 'https://www.ebi.ac.uk';
const BASE = '/chembl/api/data';

const createChemblApi = () => {
  const acts = (t, n0, n) => Array.from({ length: n }, (_, i) => ({ activity_id: n0 + i, molecule_chembl_id: `CHEMBL90${n0 + i}`, molecule_pref_name: i ? null : 'DEMOTINIB', target_chembl_id: t, target_pref_name: `Target ${t}`, assay_chembl_id: `CHEMBL70${t.slice(-1)}`, assay_type: 'B', document_chembl_id: 'CHEMBL1000', document_year: 2020, standard_type: 'IC50', standard_relation: '=', standard_value: `${12.5 + i}`, standard_units: 'nM', pchembl_value: '7.90', activity_comment: null, data_validity_comment: null, potential_duplicate: false, canonical_smiles: 'CCO', record_id: 500 + n0 + i }));
  const data = {
    targets: (q) => [{ target_chembl_id: q.get('target_chembl_id'), pref_name: `Target ${q.get('target_chembl_id')}`, target_type: 'SINGLE PROTEIN', organism: 'Homo sapiens', tax_id: 9606, species_group_flag: false, target_components: [{ accession: 'P00000', component_type: 'PROTEIN' }], cross_references: [] }],
    activities: (q) => ({ CHEMBL1: acts('CHEMBL1', 1, 3), CHEMBL2: acts('CHEMBL2', 10, 1) }[q.get('target_chembl_id')] || []),
    assays: (q) => [{ assay_chembl_id: `CHEMBL70${q.get('target_chembl_id').slice(-1)}`, assay_type: 'B', assay_type_description: 'Binding', description: 'A made-up assay', target_chembl_id: q.get('target_chembl_id'), document_chembl_id: 'CHEMBL1000', assay_organism: 'Homo sapiens', assay_tax_id: 9606, confidence_score: 9, confidence_description: 'Direct single protein target assigned', bao_label: 'single protein format', src_id: 1 }],
    mechanisms: (q) => (q.get('target_chembl_id') === 'CHEMBL1' ? [{ mec_id: 1, molecule_chembl_id: 'CHEMBL901', parent_molecule_chembl_id: 'CHEMBL901', target_chembl_id: 'CHEMBL1', mechanism_of_action: 'Demo kinase inhibitor', action_type: 'INHIBITOR', max_phase: 4, direct_interaction: true, disease_efficacy: true, mechanism_refs: [] }] : []),
    molecules: () => [1, 2].map((i) => ({ molecule_chembl_id: `CHEMBL80${i}`, pref_name: `DRUG ${i}`, max_phase: '4.0', molecule_type: 'Small molecule', first_approval: 1999 + i, oral: true, parenteral: false, topical: false, natural_product: 0, black_box_warning: i - 1, withdrawn_flag: false, therapeutic_flag: true, molecule_properties: { full_mwt: '180.16', alogp: '1.31' }, molecule_structures: { canonical_smiles: 'CC(=O)O', standard_inchi_key: `KEY-${i}` } })),
  };
  const names = { target: 'targets', activity: 'activities', assay: 'assays', mechanism: 'mechanisms', molecule: 'molecules' };
  const handler = (req) => {
    if (req.path === `${BASE}/status.json`) return { json: { chembl_db_version: 'ChEMBL_99', chembl_release_date: '2026-11-01', status: 'UP', activities: 21000000, compound_records: 3000000, disinct_compounds: 2400000, targets: 16000 } };
    const m = new RegExp(`^${BASE}/(\\w+)\\.json$`).exec(req.path);
    const key = m && names[m[1]];
    if (!key) return { status: 404, json: { error_message: 'Not found' } };
    const all = data[key](req.query);
    const limit = Math.min(Number(req.query.get('limit') || 20), 2); const offset = Number(req.query.get('offset') || 0);
    const q = new URLSearchParams(req.query); q.set('limit', String(limit)); q.set('offset', String(offset + limit));
    return { json: { page_meta: { limit, offset, next: offset + limit < all.length ? `${BASE}/${m[1]}.json?${q}` : null, previous: null, total_count: all.length }, [key]: all.slice(offset, offset + limit) } };
  };
  return { handler, advance: () => { const old = data.activities; data.activities = (q) => (q.get('target_chembl_id') === 'CHEMBL2' ? acts('CHEMBL2', 10, 2) : old(q)); } };
};

module.exports = { createChemblApi, ORIGIN };
