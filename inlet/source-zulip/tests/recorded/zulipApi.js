'use strict';
// Recorded Zulip REST API for the tests, written by hand in the shape of
// Zulip's API documentation (zulip.com/api); NOT captured from a real
// organization. Every name and message in it is made up.
//
// HTTP Basic sign-in with email and API key. Answers are { result: 'success',
// msg: '', ... }; messages take anchor, include_anchor, num_before, num_after
// and narrow, and answer { messages, found_newest }. Errors are
// { result: 'error', msg, code }.

const ORIGIN = 'https://acme.zulipchat.com';
const EMAIL = 'warehouse-bot@acme.zulipchat.com';
const KEY = 'ExampleZulipKey0000000000000000';
const HOUR = 3600;

const createZulipApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 30 * 24 * HOUR;
  const ok = (o) => ({ json: { result: 'success', msg: '', ...o } });
  const data = {
    members: [1, 2, 3].map((k) => ({ user_id: k, email: `user${k}@acme.zulipchat.com`, delivery_email: k === 3 ? null : `u${k}@example.com`, full_name: k === 3 ? 'Warehouse bot' : `User ${k}`, role: k === 1 ? 100 : 400, is_active: true, is_admin: k === 1, is_owner: k === 1, is_guest: false, is_bot: k === 3, bot_type: k === 3 ? 1 : null, timezone: 'Europe/Skopje', date_joined: new Date((T0 + k) * 1000).toISOString() })),
    streams: [1, 2].map((k) => ({ stream_id: k, name: k === 1 ? 'general' : 'design', description: '', invite_only: false, is_web_public: false, is_archived: false, history_public_to_subscribers: true, message_retention_days: null, stream_post_policy: 1, date_created: T0 })),
    user_groups: [{ id: 10, name: 'role:administrators', description: 'Administrators', is_system_group: true, members: [1] }],
    messages: Array.from({ length: 2301 }, (_, k) => ({ id: 1000 + k * 3, sender_id: (k % 2) + 1, sender_email: '', sender_full_name: `User ${(k % 2) + 1}`, stream_id: (k % 2) + 1, display_recipient: k % 2 ? 'design' : 'general', subject: 'weekly', content: `message ${k}`, type: 'stream', timestamp: T0 + k * 60, last_edit_timestamp: k === 5 ? T0 + 9999 : undefined, reactions: k === 0 ? [{ emoji_name: 'tada', user_id: 2 }] : [] })),
  };
  const auth = `Basic ${Buffer.from(`${EMAIL}:${KEY}`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { result: 'error', msg: 'Invalid API key', code: 'INVALID_API_KEY' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { result: 'error', msg: 'API usage exceeded rate limit', code: 'RATE_LIMIT_HIT' } };
    switch (req.path) {
      case '/api/v1/users/me': return ok({ user_id: 3, full_name: 'Warehouse bot', email: EMAIL });
      case '/api/v1/users': return ok({ members: data.members });
      case '/api/v1/streams': return ok({ streams: data.streams });
      case '/api/v1/user_groups': return ok({ user_groups: data.user_groups });
      case '/api/v1/messages': {
        if (JSON.stringify(JSON.parse(req.query.get('narrow') || '[]')) !== '[{"operator":"streams","operand":"public"}]') return { status: 400, json: { result: 'error', msg: 'unexpected narrow' } };
        const anchor = Number(req.query.get('anchor'));
        const after = Math.min(Number(req.query.get('num_after') || 0), 5000);
        const incl = req.query.get('include_anchor') !== 'false';
        const rest = data.messages.filter((m) => (incl ? m.id >= anchor : m.id > anchor));
        const out = rest.slice(0, after);
        return ok({ messages: out, anchor, found_oldest: anchor === 0, found_newest: out.length === rest.length, found_anchor: false });
      }
      default: return { status: 404, json: { result: 'error', msg: 'Endpoint does not exist' } };
    }
  };
  const advance = () => {
    const last = data.messages[data.messages.length - 1];
    data.messages.push({ ...last, id: last.id + 7, content: 'new one', timestamp: Math.floor(Date.now() / 1000) });
    data.members[0] = { ...data.members[0], full_name: 'User 1 renamed' };
  };
  return { handler, email: EMAIL, key: KEY, advance };
};

module.exports = { createZulipApi, ORIGIN };
