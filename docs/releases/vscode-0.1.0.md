# VS Code extension release: 0.1.0

## Published artifact

| Item | Value |
|---|---|
| Extension ID | `payam-resan.payam-resan-mcp` |
| Display name | Payam Resan MCP |
| Publisher ID | `payam-resan` |
| Extension version | `0.1.0` |
| Pinned npm server | `@payam-resan/mcp@0.3.1` |
| Source commit | `cfd121c4c814e57715bbaa0da3ddf22b435b0682` |
| Published at | 2026-12-13T11:57:38.290Z |
| Marketplace extension UUID | `5333e441-c429-40fc-9493-914bd43ecc94` |
| VSIX SHA-256 | `1c02dbe58566f943f8f60074f060877f55b001d0efba6e02ef0af7830537c1b7` |

[Public Marketplace listing](https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp)

## Publication and verification

- The [manual publication workflow](https://github.com/Mojeshahr/mcp-sms-webservice/actions/runs/49106542280)
  succeeded using the publisher's GitHub Actions trusted publishing policy.
- The workflow validated the extension identity and public npm server package,
  ran the extension tests, packaged the VSIX, and passed the VS Code host test before publishing.
- The [source CI](https://github.com/Mojeshahr/mcp-sms-webservice/actions/runs/49071242625)
  passed on Node 22 and 24, including all 125 server tests and 11 extension tests.
- The public VSIX download matched the Marketplace checksum and the exact workflow artifact.
- The VSIX contains nine approved archive entries, including the runtime, manifest,
  English/Persian documentation, icon, and license. No development dependencies or
  local credentials are bundled.
- The published artifact was installed in a fresh VS Code profile and activated
  successfully in VS Code 1.150.0. Setup/removal commands and sandbox defaults were checked.
- After the listing became public, normal Marketplace installation by the exact ID
  and version also succeeded in another fresh profile:

```sh
code --install-extension payam-resan.payam-resan-mcp@0.1.0
```

Verification used no SMS API key and made no SMS service requests. This establishes
installation and extension activation; it doesn't establish a live-account send.

## Availability observation

The publisher API and downloadable VSIX became available before the web listing
and normal VS Code installation. The public listing initially returned HTTP 404,
and installation by ID initially reported not found. Both subsequently became
available without a second publication or version change.

## Client setup and separate catalog work

Users can follow the [English](../installation.en.md#vs-code-extension) or
[Persian](../installation.fa.md#افزونه-vs-code) setup guide. The extension requires
Node.js 22+ on its execution host; users enter their own key in the setup command.

See the [GitHub MCP catalog request](../distribution/github-mcp-submission.md) for
its current review status. This Extensions Marketplace publication doesn't
establish a GitHub MCP catalog listing.
