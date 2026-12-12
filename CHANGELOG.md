# Changelog

Notable changes to the Payam Resan MCP server. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/).

The entries that matter most to you are the ones that break an existing setup:
renamed tools, changed tool arguments, and new or renamed environment
variables. Those are called out first in every release.

## [0.3.0] — 2026-12-10

### Breaking changes

- V4 only. V3 endpoints, schemas, code tables and compatibility tools are removed.
  AccountInfo becomes GetAccountInfo; TokenList becomes GetToken. Send is now POST.
- All 26 V4 operations are available, including both GET template variants,
  concatenated template parameters, SMS/voice OTP, five phonebook methods and six
  campaign methods. Tool names/endpoints are listed in both READMEs.
- MCP inputs use V4 camelCase fields (p1–p10 or p for single templates). Phone
  numbers and all IDs are strings in tool inputs; wire IDs remain strings.
  The result field retains the complete V4 payload, including parts, credit,
  rejectionReason, contact row errors, paging and campaign cost/progress fields.
- Amounts and creditUnit are rials. Voice parts are billing pulses. The local
  recipient-message budget is explicitly separate from parts, pulses and money.
- PAYAM_RESAN_ENV must be exactly production for live calls. Every method respects
  the selected environment; there is no template-list production exception.
  SendMultiple is unavailable in V4 sandbox and never falls back to production.
- PAYAM_RESAN_READONLY now exposes nine query/preparation tools. Campaign draft
  creation is permitted; inbox consumption, phonebook writes, sends, finalization
  and submission are not registered.

### Added

- Explicit MCP form approval for both campaign spending operations. Clients
  without form elicitation fail closed; an agent cannot supply approval as an
  argument. Cached drafts bind content, targets, schedule and estimates to approval.
- Existing drafts can be reviewed and finalized after restarting, including drafts
  made in read-only mode. Missing quotes/full targeting details are disclosed in
  the approval form, never inferred from net spend. CampaignSubmit requires a
  matching process-local estimation draft via previewId; that separate draft remains.
- Local dryRun for every sending, phonebook-write and campaign preparation/finalization
  operation; real drafts obtain service-side estimates without sending.
- Campaign recipient-budget reservation, current-draft checks and process-local
  duplicate/uncertain-execution locks. Tehran-local timestamp validation, group
  targeting and paginated campaign reports.
- Offline-generated V4 request/result schemas and all six code tables. Unknown
  policy values remain null. Runtime output validation and snapshots cover every tool.

### Fixed

- Original/minted traceIds are returned on failures as well as successes.
- API 100, unknown errors, invalid responses and network/body-read failures retain
  budget reservations; only definite rejection refunds them. Missing credentials
  and unsupported sandbox sends do not spend budget.
- Body reading shares the HTTP timeout/error boundary. HTTP status, Retry-After
  and moreInfo survive error reporting; API 20 is correctly treated as OTP quota.
- Valid API error details also survive non-success HTTP responses; those
  transport failures remain uncertain and retain their budget reservations.
- Malformed failure envelopes retain reservations as well, including fractional
  error codes and failures that unexpectedly contain a result.
- Cancelling a campaign before its spending request releases the execution lock
  and budget reservation; a later attempt still requires fresh user approval.
- Successful service replies preserve envelope diagnostics and HTTP metadata in
  both readable and structured results, with matching public output schemas.
- Campaign execution also rechecks the reported title and note after approval,
  and clients with only URL elicitation are rejected before contacting the service.
- Build cleans dist so deleted V3 modules cannot remain in the shipped package.
- Updated compatible dependency lines (MCP SDK 1.32.2, Zod 4.6.7 and Vitest 5.1.2)
  and refreshed transitive fixes; dependency audit reports no known vulnerabilities.

## [0.2.0] — 2026-09-26

### Environment variables

- **`PAYAM_RESAN_SENDER`** now works. It was documented in `.env.example` but
  no code read it. Set it and the `sender` argument becomes optional on every
  sending tool, falling back to that line; pass a line explicitly and it wins.
- **`PAYAM_RESAN_READONLY`** added. Set to `1`, `true` or `yes` and the six
  sending tools are not registered at all — an assistant sees five tools
  instead of eleven. Off by default, so an existing setup is unaffected.
- **`PAYAM_RESAN_MAX_MESSAGES`** added, default `1000`. A cap on the total
  messages one server process will send, counted in messages rather than
  calls. Any non-negative integer is accepted. Invalid values now stop the
  server at startup with a plain sentence on stderr instead of a stack trace.

### Tool arguments

- **`dryRun`** added to all six sending tools. With `true`, no request reaches
  the service and no credit is spent; the response reports the normalised
  recipients, the message count, the sender line and which server the real
  send would have used. Validation is identical to a real send.
- **`userTraceId`** is still optional, but omitting it no longer means going
  without one: the server mints a trace id and returns it. This is the only
  safe recovery from a request that never answered, and a model that omitted
  the field previously had no recovery path at all. Applies to `SendBulk`,
  `SendMultiple` and `SendTokenMulti`; the other three methods accept no trace
  id, which is the service's own limitation.

### Added

- Every tool now declares an `outputSchema` and returns `structuredContent`
  alongside the text block, both built from one object so they cannot drift.
  Successful results only — error results carry text alone, which the protocol
  permits and which keeps the error shape out of the success schema.
- Every send response reports `budget` with what has been spent and what
  remains.
- `GetInbox` reports `count`, and warns above fifty messages that relaying all
  of them will fill the conversation's context. The response is never
  truncated: the service has no pagination and no reliable ordering, so cutting
  it would hide messages permanently.
- `serverInfo` now carries `title`, `websiteUrl`, `description` and an icon,
  which clients display to people. The icon travels as a `data:` URI generated
  from `.github/assets/logo.svg`, not as a link: a link would mean the repo has
  to stay public and reachable forever, and a dead one renders worse than no
  icon at all. `npm run build` fails if the generated file and the SVG have
  drifted apart.
- A test suite: 220 tests over seven files, including a schema snapshot per
  tool and one test that spawns the built server as a real process to prove its
  standard output carries nothing but JSON-RPC.
- A GitHub Actions workflow running the code-table drift check, typecheck,
  build, a committed-`dist` freshness check and the tests on Node 22 and 24.

### Fixed

- `GetInbox`'s guidance was backwards. `AGENTS.md` claimed the service hands
  over each message once; it does not — a call may return messages already
  seen, and the `Id` has to be checked before acting on one. A model following
  the old text avoided the tool over a hazard that does not exist while walking
  into the one that does, processing the same «لغو» repeatedly. The tool
  description now says so, and also marks inbound text as third-party data
  rather than instruction.
- `Send`'s dry run returned recipients as an array of strings where the other
  five sending tools returned an array of objects. Declaring output schemas
  turned that inconsistency into a failing call.

### Changed

- **The package is named `@payam-resan/mcp`.** Nothing was ever published under
  the earlier working name `payam-resan-mcp`, so this costs nothing now — but it
  would have cost a great deal later, because npm has no rename: moving between
  a scoped and an unscoped name means publishing a new package and deprecating
  the old one, with no redirect. `sendgrid`, `nexmo` and `messagebird` all did
  exactly that and their old names still sit dead on the registry.
  The scope carries the product brand rather than the holding company's, which
  is what Twilio did with `@sendgrid`, Salesforce with `@slack` and LY
  Corporation with `@line`. It also leaves room for the client library to sit
  beside this one as `@payam-resan/client`.
  `publishConfig.access` is set to `public`, because scoped packages are private
  by default and a forgotten command-line flag should not be able to publish
  this one privately. The command stays `payam-resan-mcp`, since a binary called
  `mcp` would collide with everything.
- `@modelcontextprotocol/sdk` to `^1.30.1`.
- Server construction moved out of `src/index.ts` into `src/server.ts`, so it
  no longer requires a transport. Tests build a server without claiming stdio,
  and the factory shape is what a future SDK v2 migration wants anyway.

## [0.1.0] — 2026-09-15

First working version. Eleven tools, one per method of the version 3 web
service, with error and status code tables generated from the vendored
OpenAPI description. Sandbox by default. Installable straight from GitHub with
`npx github:Mojeshahr/mcp-sms-webservice`; not published to npm.
