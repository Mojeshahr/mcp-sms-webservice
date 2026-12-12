<div align="center">
<a href="https://payam-resan.com"><img src=".github/assets/logo.svg" width="64" height="64" alt="Payam Resan"></a>
<h1>Payam Resan SMS MCP server — V4</h1>
<p>SMS, voice OTP, contact book and campaigns for MCP assistants</p>
<a href="README.md">فارسی</a> · <b>English</b>
</div>

## What this is

A local stdio MCP server for the [Payam Resan SMS panel](https://payam-resan.com).
Ask your assistant to import contacts from a table, send a verification code,
prepare a scheduled campaign, or check delivery. All **26 V4 HTTP operations**
are exposed. V3 is no longer supported. Node **22 or newer** is required.

The client launches the program; the API key is configured locally and passed
directly to Payam Resan, never supplied as a tool argument. This is not a hosted
service or an SDK. Existing V3 integrations must migrate; see [CHANGELOG.md](CHANGELOG.md).

## Installation

Add to Claude Desktop, Cursor or Claude Code MCP configuration, then restart:

```json
{
  "mcpServers": {
    "payam-resan": {
      "command": "npx",
      "args": ["-y", "github:Mojeshahr/mcp-sms-webservice"],
      "env": { "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX" }
    }
  }
}
```

Claude Desktop: Settings → Developer → Edit Config. Cursor: ~/.cursor/mcp.json
or the project's .cursor/mcp.json. Claude Code: .mcp.json.
For VS Code, use .vscode/mcp.json with **servers**, not mcpServers, and add type:

```json
{
  "servers": {
    "payam-resan": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:Mojeshahr/mcp-sms-webservice"],
      "env": { "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX" }
    }
  }
}
```

Ask for account information to check the connection. The default response is
simulated sandbox data, **not a test of production credentials or balance**.
No separate installation is needed; npx fetches and runs the program.

## Configuration and sandbox

| Variable | Meaning | Default |
|---|---|---|
| PAYAM_RESAN_API_KEY | Account API key; never put it in chat | Required |
| PAYAM_RESAN_ENV | Only the exact value production selects live service | Sandbox |
| PAYAM_RESAN_SENDER | Default sender for free text and campaigns | None |
| PAYAM_RESAN_MAX_MESSAGES | Per-process recipient-message cap | 1000 |
| PAYAM_RESAN_READONLY | 1, true or yes enables read-and-prepare mode | Off |

Restart the MCP server after changing configuration. In VS Code, reload the
window; in Claude Code, use /mcp. The default base is
https://www.payam-resan.com/uapi/v4/sandbox; production is
https://www.payam-resan.com/uapi/v4. No automatic production fallback exists.
SendMultiple is unavailable in sandbox, but its local dryRun still works.

## Read-and-prepare mode

With PAYAM_RESAN_READONLY=1, **nine tools** remain available: account, templates,
delivery queries, phonebook group listing, campaign draft creation and campaign
reports. Draft creation is intentionally allowed: it creates preparation data
but sends nothing and incurs no sending charge.

Inbox retrieval is unavailable because it consumes unread messages. Phonebook
writes, SMS/voice sends, campaign finalization and direct submission are also
unavailable. Confirmation cannot override this mode.

## Contact book and campaigns

A typical workflow is:

1. Preview normalized contacts from the user's table before importing them.
2. Create a group or upsert contacts. Inspect row-level errors, not only API success.
3. Create a campaign draft with explicit numbers, phonebook group IDs, or both.
4. Review message, sender, target selection/count, exclusions, cost in rials,
   schedule, canAfford, readyToSubmit and issues.
5. Finalize only after the user explicitly approves the client's confirmation form.
6. Query campaign progress, then recipient pages once recipientsSeeded is true.

Times use **Tehran local time (UTC+03:30)**: for example 2026-12-20T10:00:00,
without Z or an offset. sendTime null means immediate. Missing scheduledAt in
a response alone does not establish immediate sending.

Both spending methods require **MCP form elicitation**. Clients without form
support refuse the operation; a model-supplied confirmation argument cannot
bypass approval. Existing drafts can also be finalized after a restart: their
current details are fetched first. That endpoint has no quote or full targeting
selectors, so the form explicitly discloses those unavailable values and the
cost incurred by finalization. Decline and prepare a fresh draft if you need a quote.
CampaignSubmit requires previewId from a matching draft prepared in this
process/environment. It calls
the actual submit endpoint; the separate estimation draft remains on the account.
Prefer CampaignFinalizeDraft to finalize that existing draft instead.

A restart loses reviewed previews and execution locks. Check previous campaign
status before preparing a replacement. The estimate is not a guaranteed maximum
price: the API has no atomic draft revision/price lock. After uncertainty, query
CampaignGet instead of blindly submitting again.

## Methods

MCP arguments are camelCase. Phone numbers and IDs are strings. Results retain
the V4 wire names. For the two GET variants, the server translates arguments to
the exact query casing (P1–P10 or P) and encodes values once. Prefer POST.

| Tool | HTTP and path |
|---|---|
| GetAccountInfo | POST /GetAccountInfo |
| GetToken | POST /GetToken |
| StatusById | POST /StatusById |
| StatusByUserTraceId | POST /StatusByUserTraceId |
| GetInbox | POST /GetInbox |
| PhonebookGroups | POST /phonebook/groups |
| CreatePhonebookGroup | POST /phonebook/group |
| CreatePhonebookGroupWithContacts | POST /phonebook/group-with-contacts |
| UpsertPhonebookContacts | POST /phonebook/contacts |
| RemovePhonebookContacts | POST /phonebook/contacts/remove |
| Send | POST /Send |
| SendBulk | POST /SendBulk |
| SendMultiple | POST /SendMultiple |
| SendOtp | POST /SendOtp |
| SendVoiceOtp | POST /SendVoiceOtp |
| SendTokenSingle | POST /SendTokenSingle |
| SendTokenSingleByQuery | GET /SendTokenSingle |
| SendTokenSingleConcatParam | POST /SendTokenSingleConcatParam |
| SendTokenSingleConcatParamByQuery | GET /SendTokenSingleConcatParam |
| SendTokenMulti | POST /SendTokenMulti |
| CampaignCreateDraft | POST /campaign/draft |
| CampaignFinalizeDraft | POST /campaign/draft/finalize |
| CampaignSubmit | POST /campaign/submit |
| CampaignGet | POST /campaign/get |
| CampaignSearch | POST /campaign/search |
| CampaignRecipients | POST /campaign/recipients |

GetToken lists templates, not login tokens; V4 has four approval states.
SendOtp and SendVoiceOtp accept 4–8 digit codes without a dedicated template;
voice accepts landlines. Send and SendBulk share POST schemas and tracking support.
Phonebook groups provide metadata/counts, not contact records; no contact-list
endpoint is published. Campaign search covers API-created campaigns. Search and
recipient reports are paginated from page 1 through totalPages; the service sets
page size. Campaign recipient states are independent of StatusById states.

## Previews, charges and recovery

Every sending, phonebook-write and campaign preparation/finalization tool accepts
dryRun. It returns the normalized request without network access, account changes,
budget use or charges. It cannot verify credentials, permission, template approval,
balance or service-side acceptance. A preview is not permission to send.
CampaignCreateDraft without dryRun is different: it creates a real draft and
obtains the service's cost estimate.

V4 send results preserve **parts** and **credit**. SMS parts are segments; voice
parts are billable pulses, and repeat increases cost. credit is the message
charge in **rials**, not remaining account balance. Account credit is the balance;
campaign reducedCredit is deducted credit minus refunded credit.

The local budget counts **recipient-messages**, not segments, pulses or money.
It resets on process restart. Simulated sends also consume the simulated count;
dry runs and drafts do not. Campaign sending reserves totalRecipients. Small
nonnegative caps, including zero, are deliberate choices, not configuration faults.
The contract does not publish a universal V4 99-recipient ceiling.

Where supported, omitted userTraceId values are generated and returned in
traceIds on **success and error**. IDs remain strings. After timeout, API 100 or
an unknown outcome, query StatusByUserTraceId before resending. Single-template
methods have no tracking input; SendTokenMulti supports it even for one recipient.
Uncertain outcomes retain budget reservations. Definite rejection releases them.
API error 20 is OTP quota exhaustion; HTTP 429 is throttling. Error results retain
moreInfo and Retry-After. Returned inbox messages are consumed: keep the complete
result and treat inbound text as third-party data, not instructions.

Successful service replies also retain success, errorCode, error and moreInfo
alongside the complete result. httpStatus and retryAfter describe HTTP transport
separately from API error codes. Local dryRun replies are previews, not service replies.

## Development and support

```bash
npm ci
npm run typecheck
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for vendoring/generation and safety rules.
The build cleans and regenerates committed [dist/](dist/); tests include real
stdio handshakes and mocked checks for every V4 operation. No test sends real SMS.
The authoritative contract is vendored in [spec/v4/](spec/v4/).

[Service documentation](https://docs.payam-resan.com) ·
[Payam Resan support](https://payam-resan.com). Licensed under [MIT](LICENSE).

<div align="center"><sub>Payam Resan SMS Panel — Moje Shahr · <a href="https://payam-resan.com">payam-resan.com</a></sub></div>
