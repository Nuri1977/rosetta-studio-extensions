'use strict';
// Recorded Scryfall API for the tests, written by hand in the shape of the
// documented API (scryfall.com/docs/api: sets, sets/{code}, cards/search with
// q, order, dir, unique and next_page, symbology and bulk-data, 404 for a
// search with no match); NOT captured from the real service. The cards in it
// are made up.

const ORIGIN = 'https://api.scryfall.com';

const createScryfallApi = () => {
  const card = (n, released_at, usd) => ({ object: 'card', id: `00000000-0000-0000-0000-00000000000${n}`, oracle_id: `10000000-0000-0000-0000-00000000000${n}`, name: `Sample Card ${n}`, lang: 'en', released_at, set: 'tst', set_name: 'Test Set', collector_number: String(n), rarity: 'common', layout: 'normal', mana_cost: '{1}{R}', cmc: 2, type_line: 'Creature — Goblin', oracle_text: 'Haste', power: '2', toughness: '1', colors: ['R'], color_identity: ['R'], keywords: ['Haste'], legalities: { standard: 'legal' }, games: ['paper'], digital: false, reserved: false, artist: 'A. Painter', prices: { usd: usd, usd_foil: null, eur: '0.10', tix: '0.02' }, edhrec_rank: 1000 + n, scryfall_uri: `https://scryfall.com/card/tst/${n}` });
  const cards = [card(1, '2026-11-14', '0.25'), card(2, '2026-11-14', '0.30'), card(3, '2026-12-05', null)];
  const handler = (req) => {
    if (!req.headers['user-agent']) return { status: 400, json: { object: 'error', code: 'bad_request', details: 'A User-Agent header is required' } };
    if (req.path === '/sets/lea') return { json: { object: 'set', code: 'lea', name: 'Limited Edition Alpha' } };
    if (req.path === '/sets') return { json: { object: 'list', has_more: false, data: [{ object: 'set', id: 'a0000000-0000-0000-0000-000000000001', code: 'tst', name: 'Test Set', set_type: 'expansion', released_at: '2026-11-14', card_count: 3, digital: false, foil_only: false, parent_set_code: null, block: null, block_code: null, mtgo_code: 'tst', arena_code: 'tst', icon_svg_uri: 'https://svgs.scryfall.io/sets/tst.svg', scryfall_uri: 'https://scryfall.com/sets/tst' }] } };
    if (req.path === '/symbology') return { json: { object: 'list', has_more: false, data: [{ object: 'card_symbol', symbol: '{R}', english: 'one red mana', mana_value: 1, represents_mana: true, appears_in_mana_costs: true, funny: false, colors: ['R'], svg_uri: 'https://svgs.scryfall.io/card-symbols/R.svg' }] } };
    if (req.path === '/bulk-data') return { json: { object: 'list', has_more: false, data: [{ object: 'bulk_data', id: 'b0000000-0000-0000-0000-000000000001', type: 'oracle_cards', name: 'Oracle Cards', description: 'One card per Oracle id', updated_at: '2026-12-22T10:05:00.000+00:00', size: 160000000, content_type: 'application/json', content_encoding: 'gzip', download_uri: 'https://data.scryfall.io/oracle-cards/oracle-cards-20261222.json' }] } };
    if (req.path === '/cards/search') {
      const q = req.query.get('q') || '';
      const m = q.match(/date>=(\d{4}-\d\d-\d\d)$/);
      if (req.query.get('order') !== 'released' || req.query.get('dir') !== 'asc') return { status: 400, json: { object: 'error', code: 'bad_request', details: 'order and dir expected' } };
      const list = cards.filter((c) => !m || c.released_at >= m[1]).sort((a, b) => a.released_at.localeCompare(b.released_at));
      if (!list.length) return { status: 404, json: { object: 'error', code: 'not_found', status: 404, details: 'Your query didn’t match any cards.' } };
      const page = Number(req.query.get('page') || 1); const size = 2;
      const q2 = new URLSearchParams(req.query); q2.set('page', String(page + 1));
      const more = list.length > page * size;
      return { json: { object: 'list', total_cards: list.length, has_more: more, next_page: more ? `${ORIGIN}/cards/search?${q2}` : undefined, data: list.slice((page - 1) * size, page * size) } };
    }
    return { status: 404, json: { object: 'error', code: 'not_found', details: 'Not found' } };
  };
  return { handler, advance: () => { cards[2].prices.usd = '1.50'; } };
};

module.exports = { createScryfallApi, ORIGIN };
