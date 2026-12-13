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
npm run registry:check
npm test
npm pack --dry-run
```

`npm test` builds the distribution, including contract/icon drift checks and removal
of stale compiled files. Confirm that `dist/` matches the reviewed sources.

Review the package file list. It should include compiled modules, the vendored
contract, public documentation, `server.json`, package metadata, and the license. Exclude local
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
npm publish /tmp/payam-resan-mcp-0.3.1.tgz --access public --registry=https://registry.npmjs.org/
```

Complete any additional authentication required by npm. If the command times out
or returns an uncertain result, inspect the registry before attempting another publication.
Don't change the version or republish without checking what npm accepted.

## 5. Verify the public release

For version `0.3.1`, verify the metadata and file integrity:

```sh
npm view @payam-resan/mcp@0.3.1 version dist.integrity --registry=https://registry.npmjs.org/
```

Check the [package page](https://www.npmjs.com/package/@payam-resan/mcp), including
README rendering, language links, installation guides, logo, and license.
Check public links without repository authentication. GitHub source installation and
source links require repository read access; keep a public support channel available
for npm users who do not have that access.

Configure a clean MCP client using `npx -y @payam-resan/mcp@0.3.1` and complete a
stdio initialization and tool-list request. Expect 26 tools normally or nine with
`PAYAM_RESAN_READONLY=1`. This verification requires no API key or SMS service call.
Test the production account only when separately authorized.

After verification, record the published version and package integrity in the
release record. Git tags, GitHub releases, commits, and pushes require their own
authorization and should identify the exact source used to build the package.

See the [0.3.0 release record](docs/releases/0.3.0.md) for a completed example.
If npm reports success but the public registry shows only `0.0.0-stage`, check the
actual version and staged-package list before taking further action. Don't resubmit
or change the version blindly. A placeholder doesn't verify that users can install
the server; require the released version and matching integrity before continuing.

## Subsequent automation

For repeatable CI publication, configure
[npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
for the approved repository and workflow. Set up and verify account permissions
before enabling an automated release trigger. Keep publication separate from normal
pull-request checks and from live SMS operations.

## Publish the MCP Registry listing

The registry identity is `io.github.Mojeshahr/payam-resan`. `server.json`,
`package.json.mcpName`, and the published npm metadata must agree. Update both
manifest versions alongside the npm version for future releases.

1. Publish and verify the npm release first. The registry checks that the public
   npm package claims this exact MCP name.
2. Commit and push the approved release metadata and workflow to `main`.
3. Open this repository's **Actions** tab and select **Publish MCP Registry listing**.
4. Choose **Run workflow**, select `main`, and enter the published version, such as `0.3.1`.
5. Confirm that the metadata, publisher validation, authentication, and publication
   steps succeed. Check the listing in the
   [official registry API](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Mojeshahr%2Fpayam-resan).

The manual workflow uses GitHub Actions OIDC to prove repository ownership of the
organization namespace. It downloads a pinned, SHA-256-verified publisher. It needs
no npm token or SMS key, doesn't publish the npm package, and doesn't run on pushes.
See the [official Actions publication guide](https://modelcontextprotocol.io/registry/github-actions).

Registry publication and inclusion in a particular client's catalog are separate.
Don't promise immediate VS Code catalog visibility. The **Install in VS Code**
README link works independently of catalog discovery: it opens a configuration
review with a placeholder key and sandbox selected. Users need Node.js 22+ and
must configure their own key locally. No VS Code extension is needed for that link.
See [VS Code's MCP integration guide](https://code.visualstudio.com/api/extension-guides/ai/mcp).
