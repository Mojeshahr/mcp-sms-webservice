# GitHub MCP catalog submission

Status: ready to submit; not posted. npm `0.3.1` and the official registry
entry were verified on 2026-12-13 (`active`, `isLatest: true`). GitHub catalog
search returned no matching entry. Recheck before posting; this document doesn't
establish a GitHub catalog listing.

## Verify before submitting

```sh
curl -fsS 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Mojeshahr%2Fpayam-resan'
curl -fsS 'https://api.mcp.github.com/v0.1/servers?search=payam-resan'
```

Require version `0.3.1` with `active` and `isLatest: true` in the official registry.
If the GitHub response already includes our exact server name, don't submit a duplicate.
Check the current [onboarding discussion](https://github.com/github/github-mcp-server/discussions/1257)
for changes to its process. Initial onboarding is manual; publication to the official
registry alone doesn't establish inclusion in GitHub's feed.

## Ready-to-post request

Copy the following after the verification above passes. Submit it in the linked
onboarding discussion using the company GitHub account.

```markdown
### Onboarding request: Payam Resan

Please consider onboarding the official Payam Resan MCP server to the GitHub MCP catalog.

- Registry name: `io.github.Mojeshahr/payam-resan`
- Official registry record: https://registry.modelcontextprotocol.io/v0.1/servers/io.github.Mojeshahr%2Fpayam-resan/versions/0.3.1
- Version: `0.3.1` (`active`, `isLatest: true` at verification on 2026-12-13)
- Package: `@payam-resan/mcp@0.3.1` on npm: https://www.npmjs.com/package/@payam-resan/mcp
- Transport: local stdio; Node.js 22+; launch with `npx -y @payam-resan/mcp@0.3.1`
- Authentication: users configure their own Payam Resan API key through `PAYAM_RESAN_API_KEY`; npm installation requires no authentication.
- Repository: https://github.com/Mojeshahr/mcp-sms-webservice
- Manifest: https://github.com/Mojeshahr/mcp-sms-webservice/blob/main/server.json
- License: MIT
- Documentation: https://github.com/Mojeshahr/mcp-sms-webservice/blob/main/README.md
- VS Code extension: https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp (extension `0.1.0`, server `0.3.1`)
- API documentation and support: https://docs.payam-resan.com and https://payam-resan.com/contact/

The server exposes all 26 Payam Resan API V4 operations: SMS, voice OTP, contacts,
campaign preparation/execution, account information, and delivery reports.
Sandbox is the default. Read-and-prepare mode registers nine tools; campaign
finalization and direct submission require human approval through MCP form elicitation.
Credentials aren't exposed as tool arguments. Local dry runs don't call the SMS API.

Verification:

curl -fsS 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Mojeshahr%2Fpayam-resan'
```

After posting, record the comment URL and date here. Track GitHub's decision and
confirm the exact server appears in its API before advertising catalog availability.
