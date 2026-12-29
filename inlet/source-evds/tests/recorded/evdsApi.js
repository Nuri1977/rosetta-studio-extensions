'use strict';
// Recorded EVDS answers for the tests, written by hand in the shape of the
// EVDS web service documentation (evds2.tcmb.gov.tr); NOT captured from the
// real service. Every value in it is made up.
//
// Parameters are in the path, joined by &: /categories/type=json,
// /serieList/type=json&code=X, /series=X&startDate=dd-mm-yyyy&endDate=...&type=json.
// The key goes in the key header; a wrong one is 401.

const ORIGIN = 'https://evds2.tcmb.gov.tr';
const D = 86400000;
const KEY = 'test-key';

const createEvdsApi = (startMs, days) => {
  const S = { 'TP.DK.USD.A.YTL': { name: 'US Dollar (Buying)', base: 32, freq: 'DAILY' }, 'TP.DK.EUR.A.YTL': { name: 'Euro (Buying)', base: 35, freq: 'DAILY' }, 'TP.TUFE1YI.T1': { name: 'CPI', base: 2000, freq: 'MONTHLY' } };
  let last = startMs + (days - 1) * D;
  const pad = (n) => String(n).padStart(2, '0');
  const dmy = (t) => { const d = new Date(t); return `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`; };
  const parse = (s) => { const m = String(s).match(/^(\d{2})-(\d{2})-(\d{4})$/); return m ? Date.parse(`${m[3]}-${m[2]}-${m[1]}T00:00:00Z`) : NaN; };
  const handler = (req) => {
    if (req.headers.key !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    const p = req.path.replace(/^\/service\/evds\//, '');
    const params = Object.fromEntries(p.split('&').map((kv) => kv.split('=')));
    if (p === 'categories/type=json') return { json: [{ CATEGORY_ID: 1, TOPIC_TITLE_ENG: 'MARKET STATISTICS', TOPIC_TITLE_TR: 'PİYASA VERİLERİ' }, { CATEGORY_ID: 2, TOPIC_TITLE_ENG: 'EXCHANGE RATES', TOPIC_TITLE_TR: 'KURLAR' }] };
    if (p.startsWith('serieList/')) { const s = S[params.code]; return { json: s ? [{ SERIE_CODE: params.code, DATAGROUP_CODE: 'bie_dkdovytl', SERIE_NAME: s.name, SERIE_NAME_ENG: s.name, FREQUENCY_STR: s.freq, DEFAULT_AGG_METHOD_STR: 'LAST', START_DATE: '02-01-1950', END_DATE: dmy(last), TAG_ENG: 'rates' }] : [] }; }
    if (!params.series || params.type !== 'json') return { status: 400, json: { message: 'Bad request' } };
    const codes = params.series.split('-');
    const from = parse(params.startDate); const to = parse(params.endDate);
    if (!codes.every((c) => S[c]) || !Number.isFinite(from) || !Number.isFinite(to)) return { status: 400, json: { message: 'Bad series or dates' } };
    const items = [];
    if (S[codes[0]].freq === 'MONTHLY') {
      for (let t = from; t <= Math.min(to, last); t += D) { const d = new Date(t); if (d.getUTCDate() === 1) items.push({ Tarih: `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`, [codes[0].replace(/\./g, '_')]: String(S[codes[0]].base + d.getUTCMonth()), UNIXTIME: { $numberLong: String(t / 1000) } }); }
    } else {
      for (let t = Math.max(from, startMs); t <= Math.min(to, last); t += D) {
        const wk = new Date(t).getUTCDay(); const it = { Tarih: dmy(t), UNIXTIME: { $numberLong: String(t / 1000) } };
        for (const c of codes) it[c.replace(/\./g, '_')] = wk === 0 || wk === 6 ? null : (S[c].base + ((t / D) % 10) / 100).toFixed(4);
        items.push(it);
      }
    }
    return { json: { totalCount: items.length, items } };
  };
  const advance = () => { last += 3 * D; };
  return { handler, advance, KEY };
};

module.exports = { createEvdsApi, ORIGIN };
