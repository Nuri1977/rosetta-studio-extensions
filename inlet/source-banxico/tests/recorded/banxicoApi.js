'use strict';
// Recorded Banco de México SIE API answers for the tests, written by hand in
// the shape of the SIE API documentation (banxico.org.mx/SieAPIRest); NOT
// captured from the real service. Every value in it is made up.
//
// /series/{ids}/metadata, /series/{ids}/datos/{from}/{to} and
// /series/{ids}/datos/oportuno answer { bmx: { series: [{ idSerie, titulo,
// datos: [{ fecha: 'dd/mm/yyyy', dato: '1,234.5' or 'N/E' }] }] } }. A
// missing or wrong Bmx-Token is 401 { error: { mensaje, detalle } }.

const ORIGIN = 'https://www.banxico.org.mx';
const D = 86400000;
const P = '/SieAPIRest/service/v1/series/';
const TOKEN = 'test-token';

const createBanxicoApi = (startMs, days) => {
  const S = { SF43718: { titulo: 'Tipo de cambio FIX', base: 17, unidad: 'Pesos por Dólar' }, SF61745: { titulo: 'Tasa objetivo', base: 11, unidad: 'Porcentajes' }, SF1: { titulo: 'Base monetaria', base: 2345678.5, unidad: 'Miles de Pesos' } };
  let last = startMs + (days - 1) * D;
  const dmy = (t) => { const d = new Date(t); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const val = (id, t) => ((t / D) % 7 === 3 ? 'N/E' : fmt(S[id].base + ((t / D) % 10) / 100));
  const handler = (req) => {
    if (req.headers['bmx-token'] !== TOKEN) return { status: 401, json: { error: { mensaje: 'Token inválido', detalle: 'El token no es válido' } } };
    const m = req.path.startsWith(P) ? req.path.slice(P.length).split('/') : [];
    const ids = (m[0] || '').split(',');
    if (!ids.every((id) => S[id])) return { status: 404, json: { error: { mensaje: 'Serie no encontrada', detalle: `No existe la serie ${ids.find((id) => !S[id])}` } } };
    if (m[1] === 'metadata') return { json: { bmx: { series: ids.map((id) => ({ idSerie: id, titulo: S[id].titulo, fechaInicio: '01/01/1991', fechaFin: dmy(last), periodicidad: 'Diaria', cifra: 'Niveles', unidad: S[id].unidad, versionada: false })) } } };
    if (m[1] !== 'datos') return { status: 404, json: { error: { mensaje: 'No encontrado', detalle: req.path } } };
    if (m[2] === 'oportuno') return { json: { bmx: { series: ids.map((id) => ({ idSerie: id, titulo: S[id].titulo, datos: [{ fecha: dmy(last), dato: val(id, last + D) }] })) } } };
    const from = Date.parse(`${m[2]}T00:00:00Z`); const to = Date.parse(`${m[3]}T00:00:00Z`);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return { status: 400, json: { error: { mensaje: 'Fecha inválida', detalle: 'Use yyyy-mm-dd' } } };
    return { json: { bmx: { series: ids.map((id) => { const datos = []; for (let t = Math.max(from, startMs); t <= Math.min(to, last); t += D) datos.push({ fecha: dmy(t), dato: val(id, t) }); return { idSerie: id, titulo: S[id].titulo, datos }; }) } } };
  };
  const advance = () => { last += 4 * D; };
  return { handler, advance, TOKEN };
};

module.exports = { createBanxicoApi, ORIGIN };
