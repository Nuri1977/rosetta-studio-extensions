'use strict';
// Recorded Langfuse public API for the tests, written by hand in the shape of
// Langfuse's API reference (api.reference.langfuse.com: traces, observations,
// sessions, v2 scores, v2 prompts, v2 datasets, projects); NOT captured from a
// real project. Every trace in it is made up.
//
// Basic sign-in with the public key as user and the secret key as password.
// Lists answer { data, meta: { page, limit, totalItems, totalPages } }, paged
// with page and limit; fromTimestamp / fromStartTime narrow them.

const ORIGIN = 'https://cloud.langfuse.com';
const PK = 'pk-lf-recorded';
const SK = 'sk-lf-recorded';

const createLangfuseApi = () => {
  let calls = 0;
  const trace = (n, ts, name) => ({ id: `trace-${n}`, timestamp: ts, name, userId: `user-${n % 2}`, sessionId: 'session-1', release: 'v1.4.0', version: null, environment: 'production', tags: ['chat'], public: false, metadata: { region: 'eu' }, input: { question: `Q${n}` }, output: { answer: `A${n}` }, latency: 1.25 * n, totalCost: 0.0021 * n, observations: [`obs-${n}`], scores: [`score-${n}`], htmlPath: `/project/p1/traces/trace-${n}`, createdAt: ts, updatedAt: ts });
  const obs = (n, ts) => ({ id: `obs-${n}`, traceId: `trace-${n}`, type: 'GENERATION', name: 'llm-call', startTime: ts, endTime: ts.replace(':00.000Z', ':01.200Z'), completionStartTime: null, model: 'example-model-1', modelParameters: { temperature: 0.2 }, input: [{ role: 'user', content: `Q${n}` }], output: { role: 'assistant', content: `A${n}` }, usageDetails: { input: 120, output: 40, total: 160 }, costDetails: { total: 0.0021 }, calculatedTotalCost: 0.0021, level: 'DEFAULT', statusMessage: null, parentObservationId: null, promptId: 'prompt-v3', metadata: {}, version: null, environment: 'production', latency: 1.2, timeToFirstToken: 0.3 });
  const score = (n, ts) => ({ id: `score-${n}`, traceId: `trace-${n}`, observationId: null, sessionId: null, name: 'helpfulness', value: n % 2 ? 1 : 0.5, stringValue: null, dataType: 'NUMERIC', source: 'API', comment: null, authorUserId: null, configId: null, environment: 'production', timestamp: ts, createdAt: ts, updatedAt: ts });
  const T = ['2026-12-20T10:00:00.000Z', '2026-12-20T11:00:00.000Z', '2026-12-21T09:00:00.000Z'];
  const traces = T.map((t, i) => trace(i + 1, t, 'chat'));
  const observations = T.map((t, i) => obs(i + 1, t));
  const scores = T.map((t, i) => score(i + 1, t));
  const sessions = [{ id: 'session-1', createdAt: T[0], projectId: 'p1', environment: 'production' }];
  const prompts = [{ name: 'support-answer', type: 'text', versions: [1, 2, 3], labels: ['production', 'latest'], tags: ['support'], lastUpdatedAt: '2026-12-18T08:00:00.000Z', lastConfig: { model: 'example-model-1' } }];
  const datasets = [{ id: 'ds-1', name: 'golden-questions', description: 'Questions with known answers', metadata: null, projectId: 'p1', createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' }];
  const page = (items, req, field, fromParam) => {
    const from = req.query.get(fromParam);
    const list = items.filter((x) => !from || !field || Date.parse(x[field]) >= Date.parse(from));
    const limit = Number(req.query.get('limit') || 50);
    const p = Number(req.query.get('page') || 1);
    return { json: { data: list.slice((p - 1) * limit, p * limit), meta: { page: p, limit, totalItems: list.length, totalPages: Math.ceil(list.length / limit) } } };
  };
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${PK}:${SK}`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { message: 'Invalid credentials. Confirm that you\'ve configured the correct host.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    switch (req.path) {
      case '/api/public/projects': return { json: { data: [{ id: 'p1', name: 'Support bot' }] } };
      case '/api/public/traces':
        if (req.query.get('orderBy') !== 'timestamp.asc') return { status: 400, json: { message: 'orderBy' } };
        return page(traces, req, 'timestamp', 'fromTimestamp');
      case '/api/public/observations': return page(observations, req, 'startTime', 'fromStartTime');
      case '/api/public/sessions': return page(sessions, req, 'createdAt', 'fromTimestamp');
      case '/api/public/v2/scores': return page(scores, req, 'timestamp', 'fromTimestamp');
      case '/api/public/v2/prompts': return page(prompts, req);
      case '/api/public/v2/datasets': return page(datasets, req);
      default: return { status: 404, json: { message: 'Not found' } };
    }
  };
  const advance = () => {
    const t = '2026-12-22T15:00:00.000Z';
    traces.push(trace(4, t, 'chat'));
    observations.push(obs(4, t));
    scores.push(score(4, t));
    sessions.push({ id: 'session-2', createdAt: t, projectId: 'p1', environment: 'production' });
  };
  return { handler, pk: PK, sk: SK, advance };
};

module.exports = { createLangfuseApi, ORIGIN };
