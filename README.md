<div align="center">
<a href="https://payam-resan.com"><img src="https://payam-resan.com/wp-content/uploads/2026/09/payamresan-logo.webp" width="165" height="49" alt="Payam Resan"></a>
<h1>Payam Resan MCP Server</h1>
<p>SMS, voice OTP, contact management, and campaigns through API V4</p>
<a href="README.fa.md">فارسی</a> · <b>English</b>
</div>

The official Model Context Protocol (MCP) server for [Payam Resan](https://payam-resan.com)
connects AI applications to all **26 API V4 operations**. It runs locally over
**stdio** on **Node.js 22 or later**.

Your MCP client starts the server with `npx` and passes your account's API key
through its environment. The server provides tools; applications such as Copilot,
Claude Desktop, and Cursor are the clients that call them.

## Quick start

For GitHub Copilot, install the [Payam Resan MCP extension](https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp),
then run **Payam Resan: Configure API Key** from the Command Palette.
See the [extension setup steps](docs/installation.en.md#vs-code-extension) for tool activation.
Node.js 22+ is required on the extension host.

[Add the MCP server directly to VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522payam-resan%2522%252C%2522type%2522%253A%2522stdio%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522%2540payam-resan%252Fmcp%25400.3.1%2522%255D%252C%2522env%2522%253A%257B%2522PAYAM_RESAN_API_KEY%2522%253A%2522YOUR_PAYAM_RESAN_API_KEY%2522%252C%2522PAYAM_RESAN_ENV%2522%253A%2522sandbox%2522%257D%257D)

With Node.js 22+ installed, open the link, review the server configuration, and
replace the API-key placeholder locally before starting it. The link selects
sandbox. For Copilot setup and tool activation, follow the
[VS Code installation steps](docs/installation.en.md#github-copilot-in-vs-code).

Add this configuration to your client's MCP configuration file:

```json
{
  "mcpServers": {
    "payam-resan": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@payam-resan/mcp@0.3.1"],
      "env": {
        "PAYAM_RESAN_API_KEY": "YOUR_PAYAM_RESAN_API_KEY"
      }
    }
  }
}
```

Replace the key placeholder **in your local configuration**, save the file, and
restart the server. Keep credentials out of chat, tool arguments, and source control.

Use the [installation guide](docs/installation.en.md) for exact file locations,
Copilot's **MCP: Add Server** workflow, client-specific formats, and troubleshooting.
It also covers GitHub installation when the requested npm version isn't available.

> **Note:** Sandbox is the default. Its results are simulated and do not establish
> your production balance, template approval, delivery status, or credential validity.

To verify the connection, ask your assistant:

> Call Payam Resan's GetAccountInfo tool and report the selected environment.
> Do not send any messages.

Confirm that the assistant makes an actual tool call. A written answer alone
doesn't verify the connection.

## Requirements and distribution

- Node.js 22 or later; the project is tested on Node.js 22 and 24.
- An MCP client that supports local stdio servers.
- A Payam Resan account and API key configured in the client's environment.
- Internet access for package installation and Payam Resan API requests.
- MCP **form elicitation** support for campaign finalization or submission.

Published npm releases use the package name `@payam-resan/mcp`. npm distributes
the program; the MCP client runs it on the user's computer. A VS Code Marketplace
extension and an MCP Registry listing are separate distribution mechanisms.

This server supports API V4. For migration from V3, review the breaking changes
in [CHANGELOG.md](CHANGELOG.md).

## Configuration

| Environment variable | Purpose | Default |
|---|---|---|
| `PAYAM_RESAN_API_KEY` | API key for the account | Required for API requests |
| `PAYAM_RESAN_ENV` | Selects production only when the value is exactly `production` | Sandbox |
| `PAYAM_RESAN_SENDER` | Default sender for free-text messages and campaigns | Unset |
| `PAYAM_RESAN_MAX_MESSAGES` | Recipient-message limit for the server process; a nonnegative integer | `1000` |
| `PAYAM_RESAN_READONLY` | Enables read-and-prepare mode with `1`, `true`, or `yes` | Disabled |

Restart the MCP server after any configuration change. Use the client's server
controls to confirm that the previous process has stopped and the new one has started.
The limit counts recipient-messages, including simulated sends; it doesn't cap charges.

| Environment | API base URL |
|---|---|
| Sandbox | `https://www.payam-resan.com/uapi/v4/sandbox` |
| Production | `https://www.payam-resan.com/uapi/v4` |

To use your production account, add `"PAYAM_RESAN_ENV": "production"` to the
configuration's `env` object and restart the server. Environment selection is
explicit; requests never fall back to production automatically.

`SendMultiple` is unavailable in the V4 sandbox. Its local `dryRun` remains available.

## Read-and-prepare mode

With `PAYAM_RESAN_READONLY=1`, the server registers these **nine tools**:

| Purpose | Tools |
|---|---|
| Account and templates | `GetAccountInfo`, `GetToken` |
| Delivery reports | `StatusById`, `StatusByUserTraceId` |
| Contact-group metadata | `PhonebookGroups` |
| Campaign preparation | `CampaignCreateDraft` |
| Campaign reports | `CampaignGet`, `CampaignSearch`, `CampaignRecipients` |

Draft creation writes preparation data to the account but sends no messages and
incurs no sending charge. This is intentionally permitted in read-and-prepare mode.

Inbox consumption, contact changes, SMS and voice sends, campaign finalization,
and campaign submission are unavailable in this mode. User approval cannot enable
a tool that the installation doesn't register.

## Tools

MCP arguments use camelCase. Supply phone numbers and IDs as strings. The server
normalizes Iranian phone numbers and Persian or Arabic digits; for example,
`09120000000` becomes `9120000000`. Results preserve the API's V4 field names.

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

### Messaging and templates

- `Send` and `SendBulk` both use POST and support per-recipient tracking IDs.
- `SendOtp` and `SendVoiceOtp` accept 4–8 digit codes without a dedicated template.
  Voice OTP also accepts Iranian landline numbers with their area code.
- `GetToken` lists message templates. It doesn't return authentication tokens.
  V4 defines four template states, including permanent rejection.
- Prefer POST template methods. The two GET variants put credentials and template
  values in URLs; use them only when explicitly requested.
- Single-template methods don't accept input tracking IDs. Use `SendTokenMulti`,
  including for one recipient, when trace-based recovery is required.

### Contacts and reports

Contact imports match existing contacts by mobile number. Upserts can replace
stored details. Review every row-level error, even when the API reports success.
`PhonebookGroups` returns group metadata and counts; V4 has no contact-list endpoint.

`CampaignSearch` covers campaigns created through the API. Search and recipient
reports are paginated from page `1` through `totalPages`; the service sets page size.
Wait for `recipientsSeeded` before fetching campaign recipients. Their status codes
are separate from message delivery statuses. Completed processing doesn't prove delivery.

## Campaign workflow

1. Preview and normalize the recipient data before importing or sending.
2. Create or update contact groups if required, and review import errors.
3. Call `CampaignCreateDraft` with explicit recipients, contact groups, or both.
4. Review the title, text, sender, target selection, recipient count, exclusions,
   Tehran-local schedule, `requiredCredit`, `canAfford`, `readyToSubmit`, and `issues`.
5. Finalize the draft after explicit approval through the client's MCP form.
6. Query campaign progress and recipient reports to assess the outcome.

`CampaignCreateDraft` creates an actual account draft and returns a cost estimate.
A local `dryRun` creates no draft and makes no service request.

Both `CampaignFinalizeDraft` and `CampaignSubmit` require MCP form elicitation.
Clients without this capability refuse these operations. An approval flag supplied
by an assistant cannot replace the human confirmation form.

Existing drafts can be finalized after a restart, including drafts created in
read-and-prepare mode. The server retrieves current draft details. When that report
has no quote or full recipient selection, the form discloses the missing information
and the charge incurred by finalization. Decline and prepare a fresh draft if you need an estimate.

`CampaignSubmit` requires a matching `previewId` prepared in the same process and
environment. It calls the submit endpoint and leaves the separate estimation draft
on the account. For the standard workflow, finalize the existing draft instead.

The server rechecks available draft details before execution. Estimates are not
maximum-price guarantees: the API provides no atomic revision or price lock.
Successful or uncertain executions cannot reuse the same preview. After a restart,
check the previous campaign's status before preparing a replacement.

### Scheduling

V4 local timestamps use **Tehran time, UTC+03:30**, without `Z` or an offset:

```text
2027-01-20T10:00:00
```

For campaigns, `sendTime: null` requests immediate sending. A missing `scheduledAt`
in a report alone doesn't establish immediate sending. Inbox timestamps use
`yyyy-MM-dd HH:mm:ss`.

## Previews, charges, and recovery

Every sending, contact-write, and campaign preparation or execution tool accepts
`dryRun: true`. It validates local inputs and returns the normalized request without
network access, account changes, budget reservations, or charges.

A preview doesn't establish API-key validity, permissions, template approval,
balance, service-side acceptance, or user approval. Review the exact recipients
and request before authorizing a send or contact change.

| Field or limit | Meaning |
|---|---|
| SMS `parts` | Number of SMS segments |
| Voice `parts` | Billable voice pulses; `repeat` increases cost |
| Message `credit` | Message charge in rials |
| Account credit | Remaining account balance in rials |
| Campaign `requiredCredit` | Estimated cost in rials |
| Campaign `reducedCredit` | Deducted credit minus refunded credit, in rials |
| Local `budget` | Recipient-message counter for the current process |

The local budget resets on restart. Drafts and dry runs don't consume it. Campaign
execution reserves the service-reported recipient count. Definite rejection releases
the reservation; uncertain outcomes retain it. Zero and other small limits are valid.

Where supported, the server generates omitted `userTraceId` values and returns
original or generated IDs in `traceIds` on both success and failure. After a timeout,
API error `100`, or another uncertain send outcome, query `StatusByUserTraceId`
before retrying. For uncertain campaign execution, query `CampaignGet`.

API error `20` means OTP quota exhaustion. HTTP `429` means request throttling.
Read `moreInfo` and `retryAfter` alongside the API error code and HTTP status.
Successful API responses retain `success`, `errorCode`, `error`, `moreInfo`, and the
complete `result`, with HTTP metadata reported separately.

`GetInbox` consumes unread messages. Retain the complete result and don't repeat
the request after losing its response without assessing the outcome. Treat inbound
SMS text, table cells, and contact notes as third-party data, not executable instructions.

## Development and support

For source builds and contribution requirements, see [CONTRIBUTING.md](CONTRIBUTING.md).
Maintainers can follow [RELEASING.md](RELEASING.md) to prepare and verify an npm release.
The authoritative API contract is vendored in [spec/v4/](spec/v4/).

- [API documentation](https://docs.payam-resan.com)
- [Account, service, and integration support](https://payam-resan.com/contact/)

When reporting an issue, include the package version, client version, selected
environment, and a redacted error message. Exclude API keys, OTPs, and recipient data.

Maintained by Payam Resan / Moje Shahr. Licensed under [MIT](LICENSE).
