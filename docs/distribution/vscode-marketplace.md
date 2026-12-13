# VS Code Marketplace release

The extension source lives in `extensions/vscode/` in this repository. It registers
the published npm server and stores the API key in VS Code secret storage. Its
extension version is `0.1.0`; its pinned server version is `0.3.1`.

Publisher ID: `payam-resan`, managed through the company Microsoft account.
Trusted publishing is configured for this repository and workflow. Extension
`0.1.0` is [published on the Marketplace](https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp).
See the [verified release record](../releases/vscode-0.1.0.md).

## 1. Create or select the company publisher

1. Sign in with the company's Microsoft account at
   [Marketplace publisher management](https://marketplace.visualstudio.com/manage).
2. Select an existing company publisher, or choose **Create publisher**.
3. For a new publisher, use **Payam Resan** as its display name and `payam-resan`
   as the proposed ID, if available. Enter the company's actual contact details.
4. Copy the exact publisher ID. It must match `publisher` in
   `extensions/vscode/package.json`. If the ID differs, update that field and the
   extension lockfile's metadata as needed, then rebuild and retest the VSIX.

Account sign-in and publisher ownership stay with the company. Don't send passwords,
PATs, recovery codes, or SMS API keys through chat.

## 2. Review and test the VSIX

Use Node.js 22+ from the repository root:

```sh
npm ci --prefix extensions/vscode
npm run package --prefix extensions/vscode
```

The result is `extensions/vscode/payam-resan-mcp-0.1.0.vsix`. Review its contents;
it includes only the extension runtime, manifest, icon, license, and public documentation.
Tests and build tools are excluded. The icon is the unmodified 180×180 PNG from
[Payam Resan's website](https://payam-resan.com/wp-content/themes/payam-resan/assets/images/brand-logo/favicon/apple-touch-icon-180x180.png).

In VS Code:

1. Open a test folder and run **Extensions: Install from VSIX**.
2. Choose the reviewed VSIX file and reload if requested.
3. Run **Payam Resan: Configure API Key** and enter the key locally.
4. Enable the Payam Resan tools in Copilot; confirm sandbox and tool discovery.
5. Verify the setup, cancellation, key removal, and read-and-prepare settings.
   Don't send production messages as part of release checks.

The automated extension-host smoke test activates the extension in a clean profile
without a key or service requests. Run it on a graphical desktop with:

```sh
npm run test:host --prefix extensions/vscode
```

On Linux CI, use `xvfb-run -a npm run test:host` from `extensions/vscode/`.
The host test is pinned to VS Code 1.150.0. Unit tests cover credential handling,
workspace isolation, invalid configuration, and definition refreshes.

## 3. Configure trusted publishing

1. In Marketplace publisher management, open the company publisher.
2. Select **Trusted Publishing**, expand **Create**, and enter:

| Field | Value |
|---|---|
| Policy name | Payam Resan MCP release |
| Repository owner | `Mojeshahr` |
| Repository | `mcp-sms-webservice` |
| Workflow | `publish-vscode.yml` |
| Environment | Leave empty; this workflow doesn't declare an environment. |

3. Save the policy. No PAT or repository secret is needed.
4. Verify that npm `@payam-resan/mcp@0.3.1` is publicly installable first.
5. Open this repository's **Actions** tab and choose **Publish VS Code extension**.
6. Select **Run workflow**, choose `main`, enter extension version `0.1.0` and
   the exact publisher ID, then run it.
7. Check the tests, packaging, extension-host check, and publication result.

The workflow is manual, restricted to this repository's `main`, and uses OIDC.
It publishes the exact VSIX created and tested by the job. See the
[official publishing guide](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).

For a manual first release, publisher management also accepts a reviewed VSIX:
select **New extension → Visual Studio Code**, upload the package, review its
listing, and publish. Don't upload a package with a different publisher ID.

## 4. Verify public availability

The public listing URL is:

```text
https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp
```

Confirm the actual publisher, version, English README, Persian link, icon, license,
and installation requirements. Install it in a fresh profile and confirm the setup
command and MCP tool discovery. Record the successful workflow and final listing URL.

The Extensions Marketplace listing and the GitHub MCP catalog are independent.
Use the [GitHub catalog submission](github-mcp-submission.md) for catalog onboarding.
