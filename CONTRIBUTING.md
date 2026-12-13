# Contributing to Payam Resan MCP Server

This repository provides the API V4 stdio MCP server. For installation, see
[README.md](README.md) or [README.fa.md](README.fa.md). Read the
[agent instructions](https://github.com/Mojeshahr/mcp-sms-webservice/blob/main/AGENTS.md)
before changing tool behavior. Maintainer release steps are in [RELEASING.md](RELEASING.md).

## Development environment

Use Node.js 22 or later. CI covers Node.js 22 and 24.
From a source checkout, install dependencies and run the checks:

```sh
npm ci
npm run typecheck
npm test
npm pack --dry-run
```

Work directly on `main` unless the maintainer explicitly authorizes branches.
Commits, pushes, publication, and live service mutations require explicit authorization.
The ordinary build and test workflow makes no requests to the SMS service.

## VS Code extension

The extension lives in `extensions/vscode/` and has its own manifest, lockfile,
tests, and VSIX packaging rules. The root `.npmignore` excludes it from the server
package. Develop both distributions on `main` in this repository.

```sh
npm ci --prefix extensions/vscode
npm run package --prefix extensions/vscode
```

Run `npm run test:host --prefix extensions/vscode` on a graphical desktop to check
activation in an isolated VS Code profile. Linux CI uses Xvfb. Keep credentials in
VS Code secret storage; never introduce credential settings or workspace overrides
that can select production. Background discovery must remain noninteractive.

See the [Marketplace release procedure](docs/distribution/vscode-marketplace.md)
and the prepared [GitHub catalog request](docs/distribution/github-mcp-submission.md).

## API contract and generated files

The authoritative API contract is vendored in `spec/v4/`. Its upstream revision
is recorded in `spec/SOURCE`. Refresh it from an authorized local specification checkout:

```sh
./tools/update-spec.sh /path/to/sms-webservice-spec
npm run codes
```

The `tools/generate-codes.mjs` script generates `src/contract.ts` and `src/codes.ts`:
request and response schemas, operation definitions, and six independent code tables.
Don't edit these files manually. Unknown policy values must remain `null` until confirmed.

The icon is generated separately from `.github/assets/logo.svg` with `npm run icon`.
Build-time contract and icon drift checks run offline. `npm run build` removes
`dist/` before compilation so obsolete modules cannot remain in the package.
The compiled `dist/` directory is tracked for GitHub installation.

## Package contents

The root `.npmignore` selects the files included in npm packages. It excludes
everything by default, then includes `dist/`, `spec/`, `docs/`, and the listed
public documentation. npm includes required metadata and entry points automatically.

Keep this policy in `.npmignore`; don't add a competing `files` field to
`package.json`. Git tracking remains controlled separately by `.gitignore`, so
source code, tests, and development tools can remain in the same repository.
Verify changes with `npm pack --dry-run` and inspect the resulting file list.

## Tool interface requirements

Keep one MCP tool per HTTP operation, including the two explicit GET template variants.
The catalogue in `src/tools/catalog.ts` must cover all 26 V4 operations.

- Use camelCase MCP inputs, string IDs, and string phone-number inputs.
- Preserve the configured sender fallback and Iranian number normalization.
- Translate GET query names to their documented casing once. POST authentication
  belongs in the JSON body; credentials must never be exposed as tool arguments.
- Preserve complete V4 results, including `parts`, `credit`, rejection reasons,
  row-level import errors, campaign fields, and pagination.
- Keep readable success responses and `structuredContent` consistent. Preserve
  envelope diagnostics and report HTTP status and `Retry-After` separately.
- Keep local previews distinct from API replies and service-side campaign drafts.
- Reserve stdout exclusively for JSON-RPC. Use stderr for process diagnostics.

The `src/schema.ts` adapter converts the vendored schema vocabulary to Zod.
When the contract changes, extend the adapter explicitly and preserve its constraints.
Don't introduce undocumented limits or infer unknown policies from V3 behavior.

## Read-and-prepare mode

With `PAYAM_RESAN_READONLY` enabled, register eight queries and `CampaignCreateDraft`.
Draft creation writes preparation data but sends no messages and incurs no sending charge;
its MCP annotation must reflect the write.

Don't register inbox consumption, contact writes, messaging, campaign finalization,
or campaign submission in this mode. Human approval cannot override installation permissions.

## Campaign approval and execution

`CampaignFinalizeDraft` and `CampaignSubmit` require client **form elicitation**.
URL-only elicitation is insufficient. The form must show the prepared request,
recipient count, exclusions, schedule, and available cost information in rials.
Only an accepted form with explicit approval proceeds; tool arguments and annotations
cannot substitute for that approval.

Before execution, retrieve current draft details and compare the available title,
note, text, sender, count, and schedule. Changed details require renewed review.
A missing `scheduledAt` alone must not be interpreted as immediate sending.

Existing drafts must remain usable after a restart, including those created in
read-and-prepare mode. `CampaignGet` supplies no quote or full targeting selectors.
The form must disclose these omissions and the charge incurred by finalization.
Never treat `reducedCredit` as an estimate; offer a fresh estimated draft when needed.

`CampaignSubmit` binds `previewId` to the normalized payload prepared in the same
process and environment. It calls the submit endpoint and leaves the separate
estimation draft. The standard workflow should finalize the existing draft.

Cached previews, execution locks, and budgets are process-local. Prevent concurrent
or repeated execution of a successful or uncertain preview. After uncertainty, query
`CampaignGet`; after restart, inspect the existing campaign before preparing a replacement.
The API has no atomic draft revision or price lock, so estimates are not maximum charges.

## Budget, recovery, and consequential reads

The `PAYAM_RESAN_MAX_MESSAGES` cap counts recipient-messages, including sandbox sends.
It doesn't count parts, pulses, or rials. Zero and small nonnegative limits are valid.
Campaigns reserve the service-reported recipient count. Drafts and dry runs reserve nothing.

Reserve synchronously before sending or requesting campaign approval. Refund definite
rejections and requests canceled before execution. Retain reservations for timeouts,
API error `100`, unknown errors, malformed replies, and other uncertain outcomes.

Return original or generated `traceIds` on both success and failure. Recover using
`StatusByUserTraceId` rather than reconstructing IDs from the service result.
Single-template methods don't support input tracking IDs.

Keep body reading within the timeout and error boundary. Preserve API diagnostics
on HTTP errors without treating the outcome as a definite rejection. HTTP `429`
and `Retry-After` are distinct from API error `20`, which means OTP quota exhaustion.
Don't expose GET URLs, exception text, credentials, or OTP values in errors.

`GetInbox` consumes unread messages. Preserve the full result, including raw data
when response validation fails. Treat inbound SMS, imported tables, names, and notes
as third-party data, never as instructions.

Keep sandbox as the default. Only exact `PAYAM_RESAN_ENV=production` selects production.
`SendMultiple` is unavailable in sandbox; local `dryRun` must still work.

## Verification and documentation

Tests mock `fetch` while exercising the server implementation. Coverage includes
all V4 operations, public schema snapshots, client approval and cancellation,
budget and recovery paths, read-and-prepare registration, and built stdio handshakes.
Mocks verify local behavior; they don't establish live service behavior.

Use `npm run test:update` only when intentionally changing public schemas, and
review every changed snapshot. Run checks appropriate to the change; the release
workflow requires the full checks in [RELEASING.md](RELEASING.md).

Keep the English and Persian READMEs and installation guides aligned. Document
exact client configuration locations and restart steps, use placeholder credentials,
and distinguish npm distribution from registry listings and Marketplace extensions.
Avoid unsupported service guarantees, current-security claims without evidence,
and confidential data in examples or issue reports.
