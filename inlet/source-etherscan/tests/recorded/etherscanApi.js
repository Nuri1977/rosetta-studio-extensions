'use strict';
// Recorded Etherscan answers for the tests, written by hand in the shape of
// Etherscan's API V2 documentation (docs.etherscan.io, Accounts module); NOT
// captured from the real service. Every address and hash in it is made up.
//
// GET /v2/api with chainid, module, action and apikey. Answers are { status,
// message, result }; "0" with "No transactions found" and an empty list when
// there is nothing, "0"/"NOTOK" with the reason as result for a bad key.
// Lists page with page/offset (page * offset at most 10000), sorted by block;
// the connector asks page 1 again from the last block it read.
// More than 5 calls in a second get the rate limit answer (HTTP 200, status
// "0"), so the connector's pacing is tested too.

const ORIGIN = 'https://api.etherscan.io';
const KEY = 'RECORDEDETHERSCANKEY000000000000';
const A = '0x' + 'a1'.repeat(20);
const B = '0x' + 'b2'.repeat(20);
const T0 = Date.UTC(2026, 0, 1) / 1000;
const hex = (n, len) => '0x' + n.toString(16).padStart(len, '0');

const createEtherscanApi = () => {
  const recent = [];
  const txs = { [A]: [], [B]: [] };
  const internal = { [A]: [], [B]: [] };
  const tokens = { [A]: [], [B]: [] };
  for (let k = 1; k <= 1250; k += 1) txs[A].push({ blockNumber: String(19000000 + k * 10), timeStamp: String(T0 - (1250 - k) * 120), hash: hex(k, 64), nonce: String(k), blockHash: hex(k + 5000, 64), transactionIndex: String(k % 90), from: A, to: hex(k % 7, 40), value: k % 3 ? '1000000000000000000' : '0', gas: '21000', gasPrice: '12000000000', isError: k % 50 ? '0' : '1', txreceipt_status: k % 50 ? '1' : '0', input: '0x', contractAddress: '', cumulativeGasUsed: '900000', gasUsed: '21000', confirmations: '100', methodId: '0x', functionName: '' });
  for (let k = 1; k <= 40; k += 1) txs[B].push({ ...txs[A][k], hash: hex(90000 + k, 64), from: hex(3, 40), to: B });
  for (let k = 1; k <= 12; k += 1) internal[A].push({ blockNumber: String(19000000 + k * 100), timeStamp: String(T0 - k * 1000), hash: hex(k, 64), from: hex(9, 40), to: A, value: '5000000000000000', contractAddress: '', input: '', type: 'call', gas: '2300', gasUsed: '0', traceId: `0_${k}`, isError: '0', errCode: '' });
  for (let k = 1; k <= 75; k += 1) tokens[B].push({ blockNumber: String(19100000 + k), timeStamp: String(T0 - k * 300), hash: hex(70000 + k, 64), nonce: '1', blockHash: hex(1, 64), from: hex(4, 40), contractAddress: '0xdac17f958d2ee523a2206206994597c13d831ec7', to: B, value: String(1000000 * k), tokenName: 'Tether USD', tokenSymbol: 'USDT', tokenDecimal: '6', transactionIndex: '3', gas: '60000', gasPrice: '1', gasUsed: '45000', cumulativeGasUsed: '1', input: 'deprecated', confirmations: '9' });
  const balances = { [A]: '1234500000000000000000', [B]: '42' };
  const list = (rows, q) => {
    const page = Number(q.get('page') || 1); const off = Number(q.get('offset') || 10000);
    if (page * off > 10000) return { json: { status: '0', message: 'NOTOK', result: 'Result window is too large, PageNo x Offset size must be less than or equal to 10000' } };
    const from = Number(q.get('startblock') || 0);
    const sel = rows.filter((r) => Number(r.blockNumber) >= from).sort((a, b) => Number(a.blockNumber) - Number(b.blockNumber)).slice((page - 1) * off, page * off);
    return { json: sel.length ? { status: '1', message: 'OK', result: sel } : { status: '0', message: 'No transactions found', result: [] } };
  };
  const handler = (req) => {
    const q = req.query;
    if (req.path !== '/v2/api') return { status: 404, text: 'Not found' };
    if (q.get('apikey') !== KEY) return { json: { status: '0', message: 'NOTOK', result: 'Invalid API Key (#err2)|1' } };
    if (q.get('chainid') !== '1') return { json: { status: '0', message: 'NOTOK', result: 'Missing or unsupported chainid parameter' } };
    const now = Date.now(); recent.push(now); while (recent[0] < now - 1000) recent.shift();
    if (recent.length > 5) return { json: { status: '0', message: 'NOTOK', result: 'Max calls per sec rate limit reached (5/sec)' } };
    const action = q.get('action'); const a = (q.get('address') || '').toLowerCase();
    if (action === 'balance') return { json: { status: '1', message: 'OK', result: balances[a] ?? '0' } };
    if (action === 'balancemulti') return { json: { status: '1', message: 'OK', result: a.split(',').map((x) => ({ account: x, balance: balances[x] ?? '0' })) } };
    const src = { txlist: txs, txlistinternal: internal, tokentx: tokens }[action];
    if (!src) return { json: { status: '0', message: 'NOTOK', result: 'Error! Missing Or invalid Action name' } };
    return list(src[a] || [], q);
  };
  const advance = () => {
    txs[A].push({ ...txs[A][0], blockNumber: '19020000', timeStamp: String(T0 + 60), hash: hex(55555, 64) });
    balances[A] = '1234500000000000000001';
    tokens[A].push({ ...tokens[B][1], to: A, blockNumber: '19100002' });
  };
  return { key: KEY, addresses: [A, B], handler, advance };
};

module.exports = { createEtherscanApi, ORIGIN };
