# Contributing

This is the V4-only, stdio MCP server for Payam Resan. Read [AGENTS.md](AGENTS.md)
for operational guidance and [README.en.md](README.en.md) for installation.

## Contract first

[spec/v4/](spec/v4/) is vendored from the authoritative API reference.
[spec/SOURCE](spec/SOURCE) records its revision. Refresh explicitly:

```bash
./tools/update-spec.sh /path/to/sms-webservice-spec
npm run codes
```

[tools/generate-codes.mjs](tools/generate-codes.mjs) generates both
[src/contract.ts](src/contract.ts) (all request/result schemas and operations) and
[src/codes.ts](src/codes.ts) (six independent code tables). Do not edit generated
files. Build-time drift checks are offline. Do not copy V3 policies into unknown
V4 policy values: null means unconfirmed, not false or permission to retry.
The icon is generated independently from the existing SVG.

## Tool behavior

[src/schema.ts](src/schema.ts) adapts the subset of OpenAPI used by the vendored
contract to Zod. Unsupported schema constructs must fail, not disappear.
MCP inputs use camelCase, strings for phone numbers and IDs, and a configured
sender fallback. The adapter adds practical required inputs but does not invent
a V4 99-recipient ceiling. The local process budget remains independent.
GET template variants translate to the exact PascalCase query names once.
POST uses apiKey in JSON; never expose credentials as MCP arguments.

[src/tools/catalog.ts](src/tools/catalog.ts) defines all 26 tool mappings and
agent-specific guidance. Keep one tool per HTTP operation, including GET variants.
[src/tools/register.ts](src/tools/register.ts) centralizes normalization, dry runs,
budget reservation, output validation and campaign authorization. The wire result
is preserved, including parts, credit, rejectionReason, row errors and pagination.
Every success has matching text and structuredContent; errors are text plus isError.
Service successes preserve the envelope's success/errorCode/error/moreInfo fields
alongside result, with httpStatus and retryAfter recorded separately. Local dry runs
do not manufacture service diagnostics. Keep these fields in output schemas too.
Never print human messages to stdout: it belongs to JSON-RPC.

## Read-and-prepare mode

PAYAM_RESAN_READONLY exposes eight queries plus CampaignCreateDraft. Draft creation
is intentionally allowed although it creates server-side preparation data. Its
annotation is not read-only, but it does not send or charge. Inbox retrieval consumes
messages and is never registered in this mode. Neither are phonebook writes,
sending tools, campaign finalization or campaign submission.

## Confirmation and campaigns

CampaignFinalizeDraft and CampaignSubmit require explicit client form approval.
For a draft prepared in this process/environment, its normalized content, selection,
schedule, recipient count, exclusions and rial estimate are shown through an MCP
form elicitation with an unchecked approval field. Only an explicit accepted true
response proceeds. Tool arguments cannot supply approval. Clients without form
elicitation fail closed. Normal MCP tool annotations are not an approval gate.

An existing draft (including one prepared in read-only mode before restarting)
can also be finalized. CampaignGet supplies its current content, schedule and
recipient count. Because that endpoint supplies neither a price quote nor full
target selectors, the approval form explicitly discloses those unavailable values
and the cost incurred by finalization. Never invent a quote from reducedCredit.
The user can decline and prepare a fresh draft for an estimate instead.

CampaignSubmit additionally binds previewId to the exact normalized submission
payload. It calls the actual submit endpoint; its separate estimation draft remains
on the account. Prefer finalizing the existing draft to avoid an extra draft.
Before either spending operation, re-read the draft, require draft status and compare
available title/note/text/sender/count/schedule data. Require the client's form
capability explicitly; URL-only elicitation is insufficient. Null scheduledAt is not proof of immediate
sending. There is no API atomic revision/price lock; requiredCredit is an estimate,
not a server-enforced maximum charge. Do not claim stronger guarantees.

Successful or uncertain campaign executions cannot be repeated using the same
preview in this process. Query CampaignGet after uncertainty. A definite API
rejection releases the reservation and permits another separately approved attempt.
Cached previews, execution locks and recipient budgets are process-local. A restart
loses them; check previous campaign status, not a blind retry.

## Budget and recovery

The existing PAYAM_RESAN_MAX_MESSAGES cap counts recipient-messages, including
simulated sends. It does not cap SMS parts, voice pulses or money. Campaigns reserve
the draft's totalRecipients; drafts and dry runs do not consume budget. Reserve
synchronously before sending/approval so concurrent calls cannot overspend the cap.
Refund only a definite rejection. Timeout, invalid response, API 100 and unknown
errors retain their reservations. Return traceIds on success AND error. Never
reconstruct recovery IDs from the service's response alone.

HTTP 429 and Retry-After are distinct from API error 20 (OTP quota). Include
moreInfo on errors. Keep body reading inside the timeout/error boundary and do not
echo GET URLs or fetch exception text. Never automatically fall back to production.
SendMultiple is unavailable in the V4 sandbox; local dryRun still works.

## Checks

```bash
npm ci
npm run typecheck
npm test
npm pack --dry-run
```

Tests replace fetch only, not our modules. They cover every V4 operation against
vendored response examples, approval/cancellation paths, budget/recovery, read-only
registration, all public schema snapshots and a real built stdio process.
To deliberately update schemas, run npm run test:update and review each changed
snapshot. Tests do not establish live service behavior.

The build cleans dist before compiling so removed V3 files cannot ship. dist is
committed for direct GitHub installation. CI checks freshness on Node 22 and 24.
No live sending, phonebook changes, campaign creation/finalization, publication,
commit or push is part of an ordinary test run.
