'use strict';
// Recorded Banco Central do Brasil open data APIs for the tests, written by
// hand in the shape of the documented APIs (dadosabertos.bcb.gov.br: SGS
// bcdata.sgs.{code}/dados with dataInicial and dataFinal as dd/mm/yyyy, and
// the PTAX OData service: Moedas and CotacaoMoedaPeriodo); NOT captured from
// the real service. The values in it are made up.

const ORIGIN = 'https://api.bcb.gov.br';
const OLINDA = 'https://olinda.bcb.gov.br';
const BR = /^(\d\d)\/(\d\d)\/(\d{4})$/;
const US = /^'(\d\d)-(\d\d)-(\d{4})'$/;
const iso = (s, re, d, m) => { const x = s && s.match(re); return x ? `${x[3]}-${x[m]}-${x[d]}` : null; };

const createBancoCentralApi = () => {
  const sgs = { 432: [['10/12/2026', '15.00'], ['11/12/2026', '14.75']], 433: [['01/11/2026', '0.39']] };
  const ptax = { USD: [['2026-12-21 10:04:11.231', 'Abertura', 5.4012, 5.4018], ['2026-12-21 13:07:45.812', 'Fechamento PTAX', 5.4120, 5.4126]], EUR: [['2026-12-21 13:07:45.812', 'Fechamento PTAX', 6.3301, 6.3330]] };
  const sgsHandler = (req) => {
    const m = req.path.match(/^\/dados\/serie\/bcdata\.sgs\.(\d+)\/dados$/);
    if (!m) return { status: 404, json: { error: { code: 404, message: 'Not Found' } } };
    const a = iso(req.query.get('dataInicial'), BR, 1, 2); const b = iso(req.query.get('dataFinal'), BR, 1, 2);
    if (req.query.get('formato') !== 'json' || !a || !b) return { status: 400, json: { error: { code: 400, message: 'Parâmetro inválido' } } };
    if (!sgs[m[1]]) return { status: 404, json: { error: { code: 404, message: 'Série não encontrada' } } };
    return { json: sgs[m[1]].filter(([d]) => { const x = iso(d, BR, 1, 2); return x >= a && x <= b; }).map(([data, valor]) => ({ data, valor })) };
  };
  const olindaHandler = (req) => {
    const P = '/olinda/servico/PTAX/versao/v1/odata';
    if (req.query.get('$format') !== 'json') return { status: 400, text: 'format' };
    if (req.path === `${P}/Moedas`) return { json: { '@odata.context': 'x', value: [{ simbolo: 'USD', nomeFormatado: 'Dólar dos Estados Unidos', tipoMoeda: 'A' }, { simbolo: 'EUR', nomeFormatado: 'Euro', tipoMoeda: 'B' }].slice(0, Number(req.query.get('$top')) || 9) } };
    if (decodeURIComponent(req.path) === `${P}/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)`) {
      const c = (req.query.get('@moeda') || '').replace(/'/g, ''); const a = iso(req.query.get('@dataInicial'), US, 2, 1); const b = iso(req.query.get('@dataFinalCotacao'), US, 2, 1);
      if (!a || !b) return { status: 400, json: { error: { code: 400, message: 'Data inválida' } } };
      return { json: { value: (ptax[c] || []).filter(([t]) => t.slice(0, 10) >= a && t.slice(0, 10) <= b).map(([t, k, cc, cv]) => ({ paridadeCompra: 1, paridadeVenda: 1, cotacaoCompra: cc, cotacaoVenda: cv, dataHoraCotacao: t, tipoBoletim: k })) } };
    }
    return { status: 404, text: 'Not Found' };
  };
  return { sgsHandler, olindaHandler, advance: () => { sgs[432].push(['12/12/2026', '14.75']); ptax.USD.push(['2026-12-22 13:06:02.410', 'Fechamento PTAX', 5.3988, 5.3994]); } };
};

module.exports = { createBancoCentralApi, ORIGIN, OLINDA };
