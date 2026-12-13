# Changelog

Notable changes to Payam Resan MCP Server. This document follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); package versions follow
[Semantic Versioning](https://semver.org/).

Review breaking changes before upgrading an existing client configuration.
Dated entries describe project versions; npm availability is established by the
[package's published version history](https://www.npmjs.com/package/@payam-resan/mcp?activeTab=versions).

## [Unreleased]

### Documentation

- Added the published VS Code extension link and installation steps to the English
  and Persian documentation. These source documentation updates follow npm `0.3.1`.

## [0.3.1] — 2026-12-13

### Changed

- Made English the default README for npm and GitHub. Moved Persian documentation
  to `README.fa.md` and retained `README.en.md` as a compatibility link.
- Updated installation examples and registry metadata to version `0.3.1`.

## [0.3.0] — 2026-12-10

### Documentation

- Revised English and Persian public documentation for npm distribution, client
  setup, configuration, permissions, billing units, and recovery procedures.
- Added installation guides with exact client file locations, current Copilot
  configuration formats, verification steps, and troubleshooting.
- Added a maintainer release procedure covering package review, authentication,
  explicit publication, and verification of the released artifact.
- Updated the package description and used an absolute logo URL for package-page rendering.

### Packaging

- Added MCP Registry metadata for `io.github.Mojeshahr/payam-resan`, matching
  npm ownership metadata, offline consistency checks, and a manual OIDC publication workflow.
- Added VS Code install links to the English and Persian READMEs.
- Added `.npmignore` to select the compiled server, vendored contract, and public
  documentation independently of Git tracking. Removed the duplicate `files`
  field from `package.json` so the ignore rules control package contents.
- Excluded local credentials, client configurations, and temporary artifacts
  inside the included directories. Added public guides and maintainer documentation
  to the package.

### Breaking changes

- Removed V3 endpoints, schemas, code tables, and compatibility tools. The server
  supports V4 only. `AccountInfo` is now `GetAccountInfo`; `TokenList` is now
  `GetToken`; `Send` uses POST.
- Exposed all 26 V4 HTTP operations, including GET template variants, concatenated
  template parameters, SMS and voice OTP, five contact methods, and six campaign methods.
- Adopted V4 camelCase inputs. Phone numbers and IDs are strings in MCP inputs;
  wire IDs remain strings. Results preserve the complete V4 payload.
- Defined monetary values and `creditUnit` in rials. Voice `parts` are billable
  pulses. The local recipient-message budget is separate from cost and message parts.
- Applied environment selection consistently to every operation. Only exact
  `PAYAM_RESAN_ENV=production` selects production. `SendMultiple` is unavailable
  in the V4 sandbox and has no automatic production fallback.
- Changed `PAYAM_RESAN_READONLY` to register nine query/preparation tools. Campaign
  draft creation is permitted; inbox consumption, contact writes, messaging,
  campaign finalization, and submission are excluded.

### Added

- Required explicit human approval through MCP form elicitation for campaign
  finalization and submission. Clients without form support refuse these operations.
- Supported review and finalization of existing drafts after restart, including
  drafts prepared in read-and-prepare mode. Missing quotes and complete targeting
  details are disclosed in the approval form.
- Bound direct submission to a matching process-local preparation preview through
  `previewId`. The separate estimation draft remains on the account.
- Provided local `dryRun` for messaging, contact writes, and campaign preparation
  or execution. Service-side draft preparation returns a cost estimate without sending.
- Added campaign recipient reservations, current-draft checks, duplicate-execution
  locks, Tehran-local timestamp validation, group targeting, and paginated reports.
- Generated V4 request/result schemas and six code tables from the vendored contract.
  Unknown policy values remain `null`. Public schema snapshots cover every tool.

### Fixed

- Preserved original or generated `traceIds` on both successful and failed sends.
- Retained budget reservations after API error `100`, unknown errors, malformed
  replies, HTTP errors, timeouts, and response-reading failures. Definite rejection
  releases reservations; missing credentials and unsupported sandbox sends reserve nothing.
- Preserved API error diagnostics on non-success HTTP responses, with HTTP status,
  `Retry-After`, and `moreInfo` reported separately. API error `20` is OTP quota exhaustion.
- Released campaign locks and reservations when canceled before execution; another
  attempt requires new approval.
- Preserved successful envelope diagnostics and HTTP metadata in readable and
  structured results, with corresponding output schemas.
- Rechecked reported campaign title and note after approval. Rejected URL-only
  elicitation clients before contacting the service for spending operations.
- Cleaned `dist/` before compilation to prevent obsolete V3 modules from shipping.
- Updated dependency ranges and the lockfile, including MCP SDK 1.32.2,
  Zod 4.6.7, and Vitest 5.1.2.

## [0.2.0] — 2026-09-26

This version used API V3. Its tool names and inbox behavior are historical;
use the V4 documentation for current installations.

### Added

- Implemented `PAYAM_RESAN_SENDER` as the default sender when omitted from tool input.
- Added `PAYAM_RESAN_READONLY` to expose five query tools and exclude six sending tools.
- Added the process-local `PAYAM_RESAN_MAX_MESSAGES` cap, defaulting to `1000`,
  with support for zero and other nonnegative integer limits.
- Added local `dryRun` to the six V3 sending tools, returning normalized requests
  without network access or charges.
- Generated missing tracking IDs for `SendBulk`, `SendMultiple`, and `SendTokenMulti`.
- Added success output schemas and `structuredContent`, derived from the same
  response object as the readable output. Error responses use text and `isError`.
- Reported local budget usage on send responses and preserved complete inbox results.
- Added server title, website, description, and a generated inline icon.
- Added automated tool/schema tests, a built stdio handshake, and Node.js 22/24 CI checks.

### Fixed

- Corrected V3 inbox guidance about repeated messages and message-ID handling.
- Aligned the `Send` preview's recipient structure with the other sending tools.
- Rejected invalid message-cap configuration at startup with a concise stderr message.

### Changed

- Selected `@payam-resan/mcp` as the package name and retained `payam-resan-mcp`
  as the executable name. Set `publishConfig.access` to `public`.
- Updated MCP SDK to `^1.30.1`.
- Moved server construction to `src/server.ts` so tests can create a server
  independently of the stdio transport.

## [0.1.0] — 2026-09-15

### Added

- Initial V3 server with eleven tools, generated error/status tables, and sandbox
  as the default environment.
- Supported direct GitHub installation through npx. This version was not published to npm.
