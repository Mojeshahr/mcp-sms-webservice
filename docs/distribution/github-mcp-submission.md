# GitHub MCP catalog submission

Status: submitted; awaiting GitHub's manual catalog review.

- Request: [Payam Resan onboarding comment](https://github.com/github/github-mcp-server/discussions/1257#discussioncomment-20363488)
- Submitted at: `2026-12-13T12:21:48Z`
- Submitted by: GitHub account `payam-resan`
- Verified prerequisites: npm `0.3.1` and official registry entry `active`, `isLatest: true`.
- Existing discussion comments were checked before posting; no earlier Payam Resan request was found.

The comment was read back after submission and matched the prepared request.
Submission doesn't establish approval or catalog visibility. Follow this request
rather than posting duplicates.

## Check registry and catalog status

```sh
curl -fsS 'https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Mojeshahr%2Fpayam-resan'
curl -fsS 'https://api.mcp.github.com/v0.1/servers?search=payam-resan'
```

Require version `0.3.1` with `active` and `isLatest: true` in the official registry.
If the GitHub response already includes our exact server name, don't submit a duplicate.
Check the current [onboarding discussion](https://github.com/github/github-mcp-server/discussions/1257)
for changes to its process. Initial onboarding is manual; publication to the official
registry alone doesn't establish inclusion in GitHub's feed.

## Submitted request

The following text was posted in the linked onboarding discussion. The source
record is retained here for review and follow-up.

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

Track GitHub's decision through the posted request. Confirm the exact server
appears in GitHub's API before advertising catalog availability. Record approval
and verification here when they occur.
