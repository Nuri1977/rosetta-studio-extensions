'use strict';
// Code the Narodowy Bank Polski config cannot say on its own.
//
// - readAverage, readBidAsk, readGold: the API answers a range of days
//   (at most 93) with 404 when no table or price was published in it, such as
//   a window of holidays or a weekend at the end of a read; these hooks treat
//   that 404 as no data. The tables come as a list of tables, each with its
//   rates, so one record is made per rate with the table's number and days.

const day = (t) => String(t).slice(0, 10);

const ask = async (send, path) => {
  try {
    const res = await send({ path, query: { format: 'json' } });
    return Array.isArray(res.body) ? res.body : [];
  } catch (error) {
    if (error.status === 404) return [];
    throw error;
  }
};

const range = (slice) => `${day(slice.start)}/${day(slice.end)}/`;

const tables = (letters) => async function* read({ config, slice, send }) {
  for (const letter of letters) {
    if (letter === 'B' && config.read_table_b === false) continue;
    const list = await ask(send, `/exchangerates/tables/${letter}/${range(slice)}`); // eslint-disable-line no-await-in-loop
    for (const t of list) for (const r of t.rates || []) yield { table: t.table || letter, no: t.no, effectiveDate: t.effectiveDate, tradingDate: t.tradingDate, ...r };
  }
};

async function* readGold({ slice, send }) {
  yield* await ask(send, `/cenyzlota/${range(slice)}`);
}

module.exports = { readAverage: tables(['A', 'B']), readBidAsk: tables(['C']), readGold };
