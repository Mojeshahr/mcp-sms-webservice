# Publishing an npm release

This procedure publishes the Payam Resan MCP server as `@payam-resan/mcp`.
Publication uploads a versioned package to npm. Each user's MCP client downloads
and runs that package locally with the user's own API key.

An npm release does not create an MCP Registry listing or a VS Code Marketplace
extension. Those distribution channels require separate manifests and publication.

## Prerequisites

- Use a source checkout on `main` with reviewed release changes.
- Use Node.js 22 or later and npm. CI must pass on Node.js 22 and 24.
- Authenticate with an npm account that can publish to the `@payam-resan` scope.
- Obtain explicit authorization for the package version and public publication.
- Keep credentials in the user's npm configuration or approved credential mechanism;
  never add npm tokens or Payam Resan API keys to this repository.

For npm scope access and public publishing, see the
[official npm guide](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/).

## 1. Review the release metadata

Check `package.json` for the package name, version, executable, Node.js requirement,
license, repository, and public access setting. Review the package inclusion and
exclusion rules in `.npmignore`.

For a new version, update `package.json` and `package-lock.json` together. The server
reads its runtime version from `package.json`. Update version-pinned documentation,
release notes, and version-specific test expectations as part of the same review.

Review `CHANGELOG.md` and distinguish source changes from npm publication history.
The first npm release must not be described as already available before it is published.
A published name/version cannot be reused with different contents; corrections need a new version.

If an MCP Registry listing is part of the release, choose a verified namespace and
add its matching `mcpName` before publishing npm. Follow the
[registry package requirements](https://modelcontextprotocol.io/registry/package-types).
Don't invent a namespace or imply that an npm upload creates the listing.

## 2. Run the release checks

```sh
npm ci
npm run typecheck
npm test
npm pack --dry-run
```

`npm test` builds the distribution, including contract/icon drift checks and removal
of stale compiled files. Confirm that `dist/` matches the reviewed sources.

Review the package file list. It should include compiled modules, the vendored
contract, public documentation, package metadata, and the license. Exclude local
client configurations, `.npmrc`, `.env` files, API keys, and test recipient data.

The root `.npmignore` excludes files by default and includes the approved package
directories and documents. Keep it as the packaging policy; a root `files` field
would take precedence over root ignore rules. `.gitignore` controls Git tracking
independently, allowing the full development project to remain in this repository.

Create a tarball for inspection if required:

```sh
npm pack --pack-destination /tmp
```

On Windows, replace `/tmp` with an existing temporary directory. Review the tarball
contents and documentation links. To publish exactly the reviewed artifact, use
its path in the publish command below.

## 3. Authenticate and verify scope access

```sh
npm login --auth-type=web --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
```

Complete authentication in the browser. The browser approval can use the registered
security key; don't copy passwords, tokens, or recovery codes into chat or command arguments.
For a machine without a browser, add `--browser=false` and open the printed login URL
in a browser where you can complete authentication.

Confirm organization membership and publishing permissions through the account's
organization settings. An owner may also inspect roles with:

```sh
npm org ls payam-resan --json --registry=https://registry.npmjs.org/
```

Membership alone doesn't establish write access to every existing package.
See [npm browser authentication](https://docs.npmjs.com/accessing-npm-using-2fa/).

## 4. Publish the approved artifact

After release checks and explicit publication authorization, run:

```sh
npm publish --access public --registry=https://registry.npmjs.org/
```

For a reviewed tarball, pass its actual filename:

```sh
npm publish /tmp/payam-resan-mcp-0.3.0.tgz --access public --registry=https://registry.npmjs.org/
```

Complete any additional authentication required by npm. If the command times out
or returns an uncertain result, inspect the registry before attempting another publication.
Don't change the version or republish without checking what npm accepted.

## 5. Verify the public release

For version `0.3.0`, verify the metadata and file integrity:

```sh
npm view @payam-resan/mcp@0.3.0 version dist.integrity --registry=https://registry.npmjs.org/
```

Check the [package page](https://www.npmjs.com/package/@payam-resan/mcp), including
README rendering, language links, installation guides, logo, and license.
Check public links without repository authentication. GitHub source installation and
source links require repository read access; keep a public support channel available
for npm users who do not have that access.

Configure a clean MCP client using `npx -y @payam-resan/mcp@0.3.0` and complete a
stdio initialization and tool-list request. Expect 26 tools normally or nine with
`PAYAM_RESAN_READONLY=1`. This verification requires no API key or SMS service call.
Test the production account only when separately authorized.

After verification, record the published version and package integrity in the
release record. Git tags, GitHub releases, commits, and pushes require their own
authorization and should identify the exact source used to build the package.

## Subsequent automation

For repeatable CI publication, configure
[npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
for the approved repository and workflow. Set up and verify account permissions
before enabling an automated release trigger. Keep publication separate from normal
pull-request checks and from live SMS operations.
