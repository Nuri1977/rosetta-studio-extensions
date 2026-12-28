'use strict';
// Recorded GDELT DOC 2.0 API for the tests, written by hand in the shape of
// the documented API (blog.gdeltproject.org, GDELT DOC 2.0 API: mode ArtList,
// TimelineVol and TimelineTone, format json, startdatetime and enddatetime as
// YYYYMMDDHHMMSS, and plain-text answers for searches it cannot run); NOT
// captured from the real service. The articles and values in it are made up.

const ORIGIN = 'https://api.gdeltproject.org';
const toMs = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));
const seenMs = (s) => toMs(s.replace('T', '').replace('Z', ''));

const createGdeltApi = () => {
  const art = (n, seendate) => ({ url: `https://news.example.com/a${n}`, url_mobile: '', title: `Sample story ${n}`, seendate, socialimage: '', domain: 'news.example.com', language: 'English', sourcecountry: 'United Kingdom' });
  const arts = [art(1, '20261226T013000Z'), art(2, '20261226T071500Z'), art(3, '20261226T231500Z')];
  const vol = [['20261226T000000Z', 0.0123], ['20261226T120000Z', 0.0201]];
  const handler = (req) => {
    if (req.path !== '/api/v2/doc/doc') return { status: 404, text: 'Not Found' };
    const q = req.query.get('query') || '';
    if (q.replace(/"/g, '').length < 4) return { headers: { 'content-type': 'text/html' }, text: 'The specified phrase is too short.' };
    if (req.query.get('format') !== 'json') return { text: 'format' };
    if (req.query.get('timespan')) return { json: { articles: arts.slice(0, 1) } };
    const a = req.query.get('startdatetime'); const b = req.query.get('enddatetime');
    if (!/^\d{14}$/.test(a || '') || !/^\d{14}$/.test(b || '')) return { text: 'Invalid date.' };
    const inside = (d) => seenMs(d) >= toMs(a) && seenMs(d) <= toMs(b);
    const mode = req.query.get('mode');
    if (mode === 'ArtList') { const hit = arts.filter((x) => inside(x.seendate)); return { json: hit.length ? { articles: hit } : {} }; }
    if (mode === 'TimelineVol') return { json: { query_details: { title: q, date_resolution: '12h' }, timeline: [{ series: 'Volume Intensity', data: vol.filter(([d]) => inside(d)).map(([date, value]) => ({ date, value })) }] } };
    if (mode === 'TimelineTone') return { json: { query_details: { title: q, date_resolution: '12h' }, timeline: [{ series: 'Average Tone', data: vol.filter(([d]) => inside(d)).map(([date], i) => ({ date, value: -1.2 + i })) }] } };
    return { text: 'Invalid mode.' };
  };
  return { handler, advance: () => { arts.push(art(4, '20261227T031500Z')); vol.push(['20261227T000000Z', 0.0188]); } };
};

module.exports = { createGdeltApi, ORIGIN };
