import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connect, envelope, failure, json } from './harness.js';
import { resetBudget, spentSoFar } from '../src/budget.js';
import { tools } from '../src/tools/catalog.js';
import { call } from '../src/client.js';

const spec = parse(readFileSync(new URL('../spec/v4/openapi.yaml', import.meta.url), 'utf8'));
let harness: Awaited<ReturnType<typeof connect>>;
let fetchMock: ReturnType<typeof vi.fn>;
const campaign = { title: 'یادآوری', sender: '30004040', text: 'نوبت شما',
  recipients: ['09121112222'], sendTime: '2026-12-20T10:00:00' };
const draft = { campaignId: 'draft-1', totalRecipients: 1, excludedCount: 0,
  requiredCredit: 2500, currentCredit: 10000, canAfford: true, readyToSubmit: true, issues: [] };
const info = { campaignId: 'draft-1', title: campaign.title, sender: 30004040,
  text: campaign.text, status: 0, total: 1, scheduledAt: campaign.sendTime };
function route(url: string) { return url.split('/uapi/v4/')[1]!.replace(/^sandbox\//, '').split('?')[0]!; }
function argsFor(name: string): Record<string, unknown> {
  if (name === 'Send' || name === 'SendBulk') return { text: 'سلام', sender: '30004040', recipients: [{ destination: '09121112222' }] };
  if (name === 'SendMultiple') return { recipients: [{ text: 'سلام', sender: '30004040', destination: '09121112222' }] };
  if (name === 'SendOtp' || name === 'SendVoiceOtp') return { destination: name === 'SendVoiceOtp' ? '02188888888' : '09121112222', code: '۰۰۱۲۳۴', repeat: undefined };
  if (name === 'SendTokenMulti') return { templateKey: 'verify', recipients: [{ destination: '09121112222', parameters: ['الف', '1234'] }] };
  if (name.startsWith('SendTokenSingle')) return { templateKey: 'verify', destination: '09121112222',
    ...(name.includes('Concat') ? { p: 'الف;1234' } : { p1: 'الف', p2: '1234' }) };
  if (name === 'StatusById') return { ids: ['516000000000000001'] };
  if (name === 'StatusByUserTraceId') return { userTraceIds: ['516000000000000002'] };
  if (name === 'CreatePhonebookGroup') return { name: 'مشتریان' };
  if (name === 'CreatePhonebookGroupWithContacts') return { name: 'مشتریان', contacts: [{ mobile: '۰۹۱۲۱۱۱۲۲۲۲', firstName: 'نمونه', email: 'sample@example.test' }] };
  if (name === 'UpsertPhonebookContacts') return { groupId: 'group-1', contacts: [{ mobile: '+989121112222', companyName: 'نمونه' }] };
  if (name === 'RemovePhonebookContacts') return { groupId: 'group-1', mobiles: ['09121112222'] };
  if (name === 'CampaignCreateDraft' || name === 'CampaignSubmit') return { ...campaign, ...(name === 'CampaignSubmit' ? { previewId: 'draft-1' } : {}) };
  if (name === 'CampaignFinalizeDraft' || name === 'CampaignGet') return { campaignId: 'draft-1' };
  if (name === 'CampaignRecipients') return { campaignId: 'draft-1', page: 1 };
  if (name === 'CampaignSearch') return { page: 1 };
  return {};
}
function service(url: string, init?: RequestInit): Response {
  const path = route(url);
  if (path === 'campaign/draft') return envelope(draft);
  if (path === 'campaign/get') return envelope(info);
  const operation = spec.paths['/' + path][init?.method?.toLowerCase() ?? 'post'];
  return envelope(operation.responses['200'].content['application/json'].examples.success.value.result);
}
beforeEach(() => {
  for (const key of ['PAYAM_RESAN_ENV','PAYAM_RESAN_READONLY','PAYAM_RESAN_SENDER','PAYAM_RESAN_MAX_MESSAGES']) delete process.env[key];
  process.env['PAYAM_RESAN_API_KEY'] = '123456-XXXXXXXXXXXXXXX';
  resetBudget();
  fetchMock = vi.fn(service); vi.stubGlobal('fetch', fetchMock);
});
afterEach(async () => { await harness?.close(); vi.unstubAllGlobals(); });

it('covers every released V4 HTTP operation exactly once', () => {
  const expected = Object.entries(spec.paths).flatMap(([path, verbs]) => Object.keys(verbs as object).map(verb => `${verb.toUpperCase()} ${path.slice(1)}`));
  expect(tools.map(t => `${t.verb} ${t.path}`).sort()).toEqual(expected.sort());
  expect(tools).toHaveLength(26);
});
it('snapshots every public schema and exposes no secret argument', async () => {
  harness = await connect();
  const listed = (await harness.client.listTools()).tools;
  for (const tool of listed) {
    expect(JSON.stringify(tool.inputSchema)).not.toMatch(/"[Aa]piKey"/);
    await expect(JSON.stringify(tool, null, 2) + '\n').toMatchFileSnapshot(`./__toolsnaps__/${tool.name}.snap.json`);
  }
});
it.each(tools)('$name calls its V4 operation and returns the complete contract response', async tool => {
  process.env['PAYAM_RESAN_ENV'] = 'production'; // fetch is mocked; no live service requests.
  harness = await connect(true);
  if (tool.kind === 'finalize' || tool.kind === 'submit') {
    expect((await harness.call('CampaignCreateDraft', campaign)).isError).toBeUndefined();
  }
  const args = argsFor(tool.name);
  if (tool.name === 'SendOtp') delete args['repeat'];
  const answer = await harness.call(tool.name, args);
  expect(answer.isError, JSON.stringify(json(answer))).toBeUndefined();
  const result = json(answer);
  expect(result).toEqual(answer.structuredContent);
  expect(result).toMatchObject({ success: true, errorCode: null, error: null,
    moreInfo: null, httpStatus: 200, retryAfter: null });
  const [url, init] = fetchMock.mock.calls.at(-1)! as [string, RequestInit];
  expect(url).toContain('/uapi/v4/' + tool.path);
  expect(init.method).toBe(tool.verb);
  const expected = await service(url, init).json() as { result: unknown };
  expect(result['result']).toEqual(expected.result);
  if (tool.kind === 'send') {
    expect(result['result'][0]).toHaveProperty('parts');
    expect(result['result'][0]).toHaveProperty('credit');
    expect(result['creditUnit']).toBe('ریال');
  }
});
it('read-and-prepare mode exposes nine tools and blocks even known mutation names', async () => {
  process.env['PAYAM_RESAN_READONLY'] = '1';
  process.env['PAYAM_RESAN_MAX_MESSAGES'] = 'invalid';
  harness = await connect();
  const names = (await harness.client.listTools()).tools.map(t => t.name);
  expect(names).toEqual(['GetAccountInfo','GetToken','StatusById','StatusByUserTraceId',
    'PhonebookGroups','CampaignCreateDraft','CampaignGet','CampaignSearch','CampaignRecipients']);
  for (const tool of tools.filter(t => !['read','draft'].includes(t.kind))) {
    expect((await harness.call(tool.name, argsFor(tool.name))).isError).toBe(true);
  }
  expect(fetchMock).not.toHaveBeenCalled();
  expect((await harness.call('CampaignCreateDraft', campaign)).isError).toBeUndefined();
});
it.each(tools.filter(t => !['read','inbox'].includes(t.kind)))('$name dryRun never reaches the network or spends budget', async tool => {
  harness = await connect();
  const args = argsFor(tool.name); if (tool.name === 'SendOtp') delete args['repeat'];
  const answer = await harness.call(tool.name, { ...args, dryRun: true });
  expect(answer.isError, JSON.stringify(json(answer))).toBeUndefined();
  expect(json(answer)['dryRun']).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(spentSoFar()).toBe(0);
});
it('keeps large IDs as strings without changing literal message text', async () => {
  harness = await connect();
  const original = 'عبارت [1234567890123456789] و ":1234567890123456789,"';
  fetchMock.mockReturnValue(envelope([{ id: '516000000000000001', text: original, from: 9121112222, to: 30004040, time: '2026-12-10 10:00:00' }]));
  const result = json(await harness.call('GetInbox'));
  expect(result['result'][0].id).toBe('516000000000000001');
  expect(result['result'][0].text).toBe(original);
});
it('sends and queries trace IDs as strings, including after timeout', async () => {
  harness = await connect();
  fetchMock.mockRejectedValueOnce(new Error('timeout'));
  const sent = json(await harness.call('SendBulk', argsFor('SendBulk')));
  expect(sent['traceIds']).toHaveLength(1);
  const trace = sent['traceIds'][0].userTraceId;
  expect(typeof trace).toBe('string');
  expect(sent['budget'].sent).toBe(1);
  expect(sent['uncertain']).toBe(true);
  await harness.call('StatusByUserTraceId', { userTraceIds: [trace] });
  const body = JSON.parse(String(fetchMock.mock.calls.at(-1)![1].body));
  expect(body.userTraceIds).toEqual([trace]);
});
it.each([100, 999])('does not refund uncertain API error %s', async code => {
  harness = await connect(); fetchMock.mockReturnValue(failure(code));
  const result = json(await harness.call('SendBulk', argsFor('SendBulk')));
  expect(result['uncertain']).toBe(true); expect(spentSoFar()).toBe(1);
  expect(result['moreInfo']).toBe('جزئیات سقف');
});
it('refunds definite rejection and never reserves for missing credentials', async () => {
  harness = await connect(); fetchMock.mockReturnValue(failure(19));
  await harness.call('SendBulk', argsFor('SendBulk')); expect(spentSoFar()).toBe(0);
  delete process.env['PAYAM_RESAN_API_KEY'];
  await harness.call('SendBulk', argsFor('SendBulk')); expect(spentSoFar()).toBe(0);
});
it('normalizes SMS, voice landlines, Persian OTP and phonebook contacts', async () => {
  harness = await connect();
  const voice = json(await harness.call('SendVoiceOtp', { destination: '۰۲۱۸۸۸۸۸۸۸۸', code: '۰۰۱۲۳۴', repeat: true, dryRun: true }));
  expect(voice['preview'].request).toMatchObject({ destination: 2188888888, code: '001234', repeat: true });
  const contacts = json(await harness.call('UpsertPhonebookContacts', { ...argsFor('UpsertPhonebookContacts'), dryRun: true }));
  expect(contacts['preview'].request.contacts[0].mobile).toBe(9121112222);
});
it('does not silently fall back to production for SendMultiple', async () => {
  harness = await connect();
  expect((await harness.call('SendMultiple', argsFor('SendMultiple'))).isError).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled(); expect(spentSoFar()).toBe(0);
});
it('GET uses exact V4 query casing and encodes template values once', async () => {
  harness = await connect();
  await harness.call('SendTokenSingleByQuery', { templateKey: 'verify', destination: '09121112222', p1: 'سلام & دنیا' });
  const url = new URL(fetchMock.mock.calls[0]![0]);
  expect(url.searchParams.get('P1')).toBe('سلام & دنیا');
  expect(url.searchParams.get('TemplateKey')).toBe('verify');
  expect(url.searchParams.has('p1')).toBe(false);
});
it('keeps partial phonebook errors visible even when the API succeeds', async () => {
  harness = await connect();
  const result = { groupId: '1', errors: [{ index: '2', title: 'نامعتبر', problems: ['خطا'] }], message: null };
  fetchMock.mockReturnValue(envelope(result));
  expect(json(await harness.call('UpsertPhonebookContacts', argsFor('UpsertPhonebookContacts')))['result']).toEqual(result);
});
it('rejects invalid local times, empty targets and invalid trace IDs before network/budget', async () => {
  harness = await connect();
  for (const sendTime of ['2026-12-20T10:00:00Z','2026-12-20T10:00:00+03:30']) {
    expect((await harness.call('CampaignCreateDraft', { ...campaign, sendTime })).isError).toBe(true);
  }
  expect((await harness.call('CampaignCreateDraft', { ...campaign, recipients: [] })).isError).toBe(true);
  expect((await harness.call('SendBulk', { ...argsFor('SendBulk'), recipients: [{ destination: '09121112222', userTraceId: 'bad' }] })).isError).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled(); expect(spentSoFar()).toBe(0);
});
it('preserves V4 quota details separately from HTTP throttling', async () => {
  fetchMock.mockReturnValueOnce(failure(20));
  const quota = await call('SendOtp'); expect(quota.code).toBe(20);
  fetchMock.mockReturnValueOnce(new Response('slow down', { status: 429, headers: { 'Retry-After': '60' } }));
  const throttle = await call('GetAccountInfo');
  expect(throttle.httpStatus).toBe(429); expect(throttle.retryAfter).toBe('60'); expect(throttle.code).toBeNull();
});
it.each([400, 429, 500])('preserves API diagnostics on HTTP %s without assuming the send was rejected', async status => {
  harness = await connect();
  fetchMock.mockReturnValue(new Response(JSON.stringify({ success: false,
    errorCode: 19, error: 'اعتبار کافی نیست', moreInfo: 'جزئیات سرویس', result: null }),
  { status, headers: { 'Retry-After': '60' } }));
  const answer = await harness.call('SendBulk', argsFor('SendBulk'));
  expect(answer.isError).toBe(true);
  expect(json(answer)).toMatchObject({ errorCode: 19, error: 'اعتبار کافی نیست',
    moreInfo: 'جزئیات سرویس', httpStatus: status, retryAfter: '60', uncertain: true,
    budget: { sent: 1 } });
  expect(json(answer)['traceIds']).toHaveLength(1);
  expect(spentSoFar()).toBe(1);
});
it('does not trust a successful API envelope on an HTTP error', async () => {
  fetchMock.mockReturnValue(new Response(await envelope([]).text(), { status: 500 }));
  const answer = await call('SendBulk');
  expect(answer.ok).toBe(false); expect(answer.uncertain).toBe(true);
  expect(answer.httpStatus).toBe(500);
});
it.each([
  { errorCode: 19.5 },
  { result: [{ id: '516000000000000001', parts: 1, credit: 100 }] },
  { error: { message: 'invalid' } },
  { moreInfo: ['invalid'] },
])('retains the send reservation for a malformed failure envelope: %j', async invalid => {
  harness = await connect();
  fetchMock.mockReturnValue(new Response(JSON.stringify({ success: false,
    errorCode: 19, error: 'رد درخواست', moreInfo: null, result: null, ...invalid })));
  const answer = await harness.call('SendBulk', argsFor('SendBulk'));
  expect(answer.isError).toBe(true);
  expect(json(answer)).toMatchObject({ uncertain: true, httpStatus: 200, budget: { sent: 1 } });
  expect(json(answer)['traceIds']).toHaveLength(1);
  expect(spentSoFar()).toBe(1);
});
it('preserves successful envelope diagnostics alongside the complete wire result', async () => {
  harness = await connect();
  const result = [{ id: '516000000000000001', parts: 2, credit: 5000 }];
  fetchMock.mockReturnValue(new Response(JSON.stringify({ success: true, errorCode: null,
    error: null, moreInfo: 'service diagnostic', result }),
  { headers: { 'Retry-After': '60' } }));
  const answer = await harness.call('SendBulk', argsFor('SendBulk'));
  expect(answer.isError).toBeUndefined();
  expect(json(answer)).toMatchObject({ success: true, errorCode: null, error: null,
    moreInfo: 'service diagnostic', httpStatus: 200, retryAfter: '60', result });
  expect(json(answer)).toEqual(answer.structuredContent);
});
it('handles null/invalid envelopes and body-read failures without leaking GET secrets', async () => {
  for (const response of [new Response('null'), new Response('[]'), new Response('{}'),
    { status: 200, headers: new Headers(), text: async () => { throw new Error('secret'); } }]) {
    fetchMock.mockResolvedValueOnce(response);
    const result = await call('SendTokenSingle', { p1: 'secret' }, 'GET');
    expect(result.ok).toBe(false); expect(result.uncertain).toBe(true);
    expect(JSON.stringify(result)).not.toContain('secret');
  }
});

describe('campaign authorization', () => {
  it.each([false, 'decline', 'cancel', 'unsupported'] as const)('does not spend when approval is %s', async approval => {
    harness = await connect(approval);
    await harness.call('CampaignCreateDraft', campaign);
    const result = await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' });
    expect(result.isError).toBe(true);
    expect(fetchMock.mock.calls.map(c => route(c[0]))).toEqual(['campaign/draft']);
    expect(spentSoFar()).toBe(0);
  });
  it('requires reviewed preparation, binds approval to content and prevents double finalization', async () => {
    harness = await connect(true);
    await harness.call('CampaignCreateDraft', campaign);
    expect((await harness.call('CampaignSubmit', { ...campaign, text: 'متن عوض شد', previewId: 'draft-1' })).isError).toBe(true);
    expect(harness.approvals).toHaveLength(0);
    expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBeUndefined();
    expect(JSON.stringify(harness.approvals)).toContain('2500');
    expect(JSON.stringify(harness.approvals)).toContain('2026-12-20T10:00:00');
    expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBe(true);
    expect(spentSoFar()).toBe(1);
  });
  it('refuses changed remote drafts after approval and refunds the reservation', async () => {
    harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
    fetchMock.mockReturnValue(envelope({ ...info, total: 2 }));
    expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBe(true);
    expect(spentSoFar()).toBe(0);
    expect(fetchMock.mock.calls.some(c => route(c[0]) === 'campaign/draft/finalize')).toBe(false);
  });
  it.each(['CampaignFinalizeDraft', 'CampaignSubmit'])('%s rejects clients with only URL elicitation before any service call', async name => {
    harness = await connect('url-only');
    const answer = await harness.call(name, argsFor(name));
    expect(answer.isError).toBe(true);
    expect(json(answer)['error']).toContain('elicitation');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(spentSoFar()).toBe(0);
  });
  it.each([
    ['CampaignFinalizeDraft', 'title'], ['CampaignFinalizeDraft', 'note'],
    ['CampaignSubmit', 'title'], ['CampaignSubmit', 'note'],
  ])('%s refuses a remotely changed %s without spending', async (name, field) => {
    harness = await connect(true);
    await harness.call('CampaignCreateDraft', campaign);
    fetchMock.mockImplementation((url: string, init?: RequestInit) => route(url) === 'campaign/get'
      ? envelope({ ...info, [field]: 'changed after preparation' }) : service(url, init));
    const answer = await harness.call(name!, argsFor(name!));
    expect(answer.isError).toBe(true);
    expect(harness.approvals).toHaveLength(1);
    expect(spentSoFar()).toBe(0);
    expect(fetchMock.mock.calls.some(c => ['campaign/draft/finalize', 'campaign/submit'].includes(route(c[0])))).toBe(false);
  });
});

it('finalizes a draft prepared in read-only mode after restart without inventing a quote', async () => {
  process.env['PAYAM_RESAN_READONLY'] = '1';
  harness = await connect(true);
  await harness.call('CampaignCreateDraft', campaign);
  await harness.close();
  delete process.env['PAYAM_RESAN_READONLY'];
  harness = await connect(true);
  const answer = await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' });
  expect(answer.isError, JSON.stringify(json(answer))).toBeUndefined();
  expect((harness.approvals[0] as { message: string }).message).toContain('"requiredCredit":null');
  expect(JSON.stringify(harness.approvals)).toContain('estimateAvailable');
});
it('does not infer immediate sending from a missing scheduledAt on a cached draft', async () => {
  harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
  fetchMock.mockImplementation((url: string, init?: RequestInit) => route(url) === 'campaign/get'
    ? envelope({ ...info, scheduledAt: null }) : service(url, init));
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBeUndefined();
  expect(JSON.stringify(harness.approvals)).toContain(campaign.sendTime);
});
it('retains the campaign reservation and blocks another execution after timeout', async () => {
  harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (route(url) === 'campaign/draft/finalize') throw new Error('timeout');
    return service(url, init);
  });
  const answer = json(await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' }));
  expect(answer['uncertain']).toBe(true); expect(spentSoFar()).toBe(1);
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBe(true);
  expect(harness.approvals).toHaveLength(1);
});
it('releases the campaign lock on cancellation before sending and requires fresh approval', async () => {
  harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
  const controller = new AbortController();
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (route(url) === 'campaign/get') return Object.assign(envelope(info), {
      text: async () => {
        controller.abort();
        // Wait for the real MCP cancellation notification to reach the server.
        await vi.waitFor(() => expect(init?.signal?.aborted).toBe(true));
        return JSON.stringify({ success: true, errorCode: null, error: null, moreInfo: null, result: info });
      },
    });
    return service(url, init);
  });
  const cancelled = harness.client.callTool({ name: 'CampaignFinalizeDraft',
    arguments: { campaignId: 'draft-1' } }, undefined, { signal: controller.signal }).catch(error => error);
  expect(await cancelled).toBeInstanceOf(Error);
  await vi.waitFor(() => expect(spentSoFar()).toBe(0));
  expect(fetchMock.mock.calls.some(c => route(c[0]) === 'campaign/draft/finalize')).toBe(false);
  fetchMock.mockImplementation(service);
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBeUndefined();
  expect(harness.approvals).toHaveLength(2); expect(spentSoFar()).toBe(1);
});
it('requires a new approval after a definite campaign rejection', async () => {
  harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
  fetchMock.mockImplementation((url: string, init?: RequestInit) => route(url) === 'campaign/draft/finalize'
    ? failure(19) : service(url, init));
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBe(true);
  expect(spentSoFar()).toBe(0);
  fetchMock.mockImplementation(service);
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBeUndefined();
  expect(harness.approvals).toHaveLength(2);
});
it('caps concurrent sends before network and supports zero/small caps', async () => {
  process.env['PAYAM_RESAN_MAX_MESSAGES'] = '1'; harness = await connect();
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => { await waiting; return service(url, init); });
  const first = harness.call('SendBulk', argsFor('SendBulk'));
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect((await harness.call('SendBulk', argsFor('SendBulk'))).isError).toBe(true);
  release(); expect((await first).isError).toBeUndefined();
  expect(spentSoFar()).toBe(1);
  process.env['PAYAM_RESAN_MAX_MESSAGES'] = '0';
  expect((await harness.call('SendBulk', argsFor('SendBulk'))).isError).toBe(true);
});
it('retains reservations when a send response violates its result schema', async () => {
  harness = await connect(); fetchMock.mockReturnValue(envelope([{ id: 516000000000000001, parts: 1, credit: 100 }]));
  const answer = await harness.call('SendBulk', argsFor('SendBulk'));
  expect(answer.isError).toBe(true); expect(json(answer)['uncertain']).toBe(true); expect(spentSoFar()).toBe(1);
});
it('does not accept an agent-supplied campaign approval flag', async () => {
  harness = await connect(true);
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1', approve: true })).isError).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled(); expect(harness.approvals).toHaveLength(0);
});
it('supports group-only campaign preparation without guessing its size', async () => {
  harness = await connect();
  const answer = await harness.call('CampaignCreateDraft', { ...campaign, recipients: [], phoneBookGroupIds: ['group-1'] });
  expect(answer.isError).toBeUndefined(); expect(json(answer)['result'].totalRecipients).toBe(1);
  expect(spentSoFar()).toBe(0);
});
it('preserves voice pulse/credit semantics and does not invent an SMS segment budget', async () => {
  harness = await connect();
  fetchMock.mockReturnValue(envelope([{ id: '516000000000000001', userTraceId: '1', parts: 7, credit: 12500, sender: 30004040, finalText: '1234' }]));
  const answer = json(await harness.call('SendVoiceOtp', { destination: '02188888888', code: '1234', repeat: true }));
  expect(answer['result'][0]).toMatchObject({ parts: 7, credit: 12500 });
  expect(answer['budget']).toMatchObject({ sent: 1, unit: 'recipient-messages' });
});
it('returns consumed inbox data even when a row violates the result schema', async () => {
  harness = await connect();
  const raw = [{ id: '1', text: 'لغو', from: 9121112222, to: 30004040, time: null }];
  fetchMock.mockReturnValue(envelope(raw));
  const answer = await harness.call('GetInbox');
  expect(answer.isError).toBe(true); expect(json(answer)['rawResult']).toEqual(raw);
});
it('does not reintroduce the V3 batch limit into V4', async () => {
  harness = await connect();
  const answer = await harness.call('SendBulk', { text: 'سلام', sender: '30004040',
    recipients: Array.from({ length: 100 }, (_, i) => ({ destination: String(9121112222 + i) })) });
  expect(answer.isError, JSON.stringify(json(answer))).toBeUndefined();
  expect(spentSoFar()).toBe(100);
  const body = JSON.parse(String(fetchMock.mock.calls[0]![1].body));
  expect(new Set(body.recipients.map((row: { userTraceId: string }) => row.userTraceId)).size).toBe(100);
});
it('prevents concurrent campaign spending across finalize and submit', async () => {
  harness = await connect(true); await harness.call('CampaignCreateDraft', campaign);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (route(url) === 'campaign/get') await gate;
    return service(url, init);
  });
  const first = harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' });
  await vi.waitFor(() => expect(harness.approvals).toHaveLength(1));
  expect((await harness.call('CampaignSubmit', { ...campaign, previewId: 'draft-1' })).isError).toBe(true);
  release(); expect((await first).isError).toBeUndefined();
  expect(spentSoFar()).toBe(1); expect(harness.approvals).toHaveLength(1);
});
it('blocks unready drafts before requesting approval', async () => {
  harness = await connect(true);
  fetchMock.mockReturnValue(envelope({ ...draft, readyToSubmit: false, issues: ['خط مجاز نیست'] }));
  await harness.call('CampaignCreateDraft', campaign);
  expect((await harness.call('CampaignFinalizeDraft', { campaignId: 'draft-1' })).isError).toBe(true);
  expect(harness.approvals).toHaveLength(0); expect(spentSoFar()).toBe(0);
});
