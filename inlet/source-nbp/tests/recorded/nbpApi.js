'use strict';
// Recorded Narodowy Bank Polski API for the tests, written by hand in the
// shape of the documented API (api.nbp.pl: exchangerates/tables/{A,B,C}/
// {start}/{end}/ and cenyzlota/{start}/{end}/ with format=json, 404 when a
// range has no data); NOT captured from the real service. The rates in it
// are made up.

const ORIGIN = 'https://api.nbp.pl';
const P = '/api';

const createNbpApi = () => {
  const A = [{ table: 'A', no: '245/A/NBP/2026', effectiveDate: '2026-12-21', rates: [{ currency: 'dolar amerykański', code: 'USD', mid: 3.9512 }, { currency: 'euro', code: 'EUR', mid: 4.1623 }] }, { table: 'A', no: '246/A/NBP/2026', effectiveDate: '2026-12-22', rates: [{ currency: 'dolar amerykański', code: 'USD', mid: 3.9478 }, { currency: 'euro', code: 'EUR', mid: 4.1590 }] }];
  const B = [{ table: 'B', no: '051/B/NBP/2026', effectiveDate: '2026-12-16', rates: [{ currency: 'afgani (Afganistan)', code: 'AFN', mid: 0.0571 }] }];
  const C = [{ table: 'C', no: '246/C/NBP/2026', tradingDate: '2026-12-21', effectiveDate: '2026-12-22', rates: [{ currency: 'dolar amerykański', code: 'USD', bid: 3.9101, ask: 3.9891 }] }];
  const gold = [{ data: '2026-12-21', cena: 512.34 }, { data: '2026-12-22', cena: 514.02 }];
  const inRange = (d, s, e) => d >= s && d <= e;
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (req.query.get('format') !== 'json') return { status: 400, text: '400 BadRequest' };
    if (op === '/exchangerates/tables/A/') return { json: [A.at(-1)] };
    let m = op.match(/^\/exchangerates\/tables\/([ABC])\/(\d{4}-\d\d-\d\d)\/(\d{4}-\d\d-\d\d)\/$/);
    if (m) {
      const list = { A, B, C }[m[1]].filter((t) => inRange(t.effectiveDate, m[2], m[3]));
      return list.length ? { json: list } : { status: 404, text: '404 NotFound - Not Found - Brak danych' };
    }
    m = op.match(/^\/cenyzlota\/(\d{4}-\d\d-\d\d)\/(\d{4}-\d\d-\d\d)\/$/);
    if (m) {
      const list = gold.filter((g) => inRange(g.data, m[1], m[2]));
      return list.length ? { json: list } : { status: 404, text: '404 NotFound - Not Found - Brak danych' };
    }
    return { status: 404, text: '404 NotFound' };
  };
  return { handler, advance: () => { A.push({ table: 'A', no: '247/A/NBP/2026', effectiveDate: '2026-12-23', rates: [{ currency: 'dolar amerykański', code: 'USD', mid: 3.9420 }, { currency: 'euro', code: 'EUR', mid: 4.1555 }] }); gold.push({ data: '2026-12-23', cena: 515.8 }); } };
};

module.exports = { createNbpApi, ORIGIN };
