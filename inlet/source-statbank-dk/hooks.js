'use strict';
// Code the Statistics Denmark config cannot say on its own.
//
// - flattenSubjects: subjects come as a tree (each with its subjects);
//   this makes one record per subject with its parent and level.
// - readFigures: a table's figures are asked for with every value of every
//   variable (code=*), which needs the variable ids from tableinfo first. The
//   answer is the BULK format, semicolon-separated text with a header row of
//   variable ids and INDHOLD (the figure) last; one record is made per row.

const flattenSubjects = (body) => {
  const out = [];
  const walk = (list, parentId, level) => {
    for (const s of Array.isArray(list) ? list : []) {
      out.push({ id: String(s.id), description: s.description, parent_id: parentId, level, active: s.active, has_subjects: s.hasSubjects });
      walk(s.subjects, String(s.id), level + 1);
    }
  };
  walk(body, null, 1);
  return out;
};

const parseLine = (line) => {
  const cells = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ';') { cells.push(cur); cur = ''; } else cur += ch;
  }
  cells.push(cur);
  return cells;
};

async function* readFigures({ slice, vars, send }) {
  const table = slice.value;
  const info = (await send({ path: `/tableinfo/${table}`, query: { format: 'JSON', lang: vars.lang } })).body || {};
  const ids = (info.variables || []).map((v) => v.id);
  const query = { lang: vars.lang, valuePresentation: 'Code', delimiter: 'Semicolon' };
  for (const id of ids) query[id] = '*';
  const res = await send({ path: `/data/${table}/BULK`, query, headers: { accept: 'text/csv' } });
  const text = typeof res.body === 'string' ? res.body : String(res.body ?? '');
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return;
  const head = parseLine(lines[0]);
  const vi = head.length - 1;
  const ti = head.findIndex((h) => /^(tid|time)$/i.test(h));
  for (const line of lines.slice(1)) {
    const c = parseLine(line);
    const dimensions = {};
    head.forEach((h, i) => { if (i !== vi && i !== ti) dimensions[h] = c[i]; });
    const raw = (c[vi] || '').trim();
    const num = raw && !/^\.+$/.test(raw) ? Number(raw.replace(',', '.')) : null;
    yield { table, key: head.slice(0, vi).map((_, i) => c[i]).join('|'), time: ti >= 0 ? c[ti] : null, dimensions, value: Number.isFinite(num) ? num : null, valueText: raw };
  }
}

module.exports = { flattenSubjects, readFigures };
