# Installation and client configuration

[Project overview](../README.md) · [فارسی](installation.fa.md)

Configure Payam Resan as a **local stdio MCP server** in your AI application.
The client starts the process, supplies its environment, and makes its tools available.

## VS Code extension

1. Install [Node.js 22+](https://nodejs.org/en/download) on the host where VS Code
   runs extensions. For WSL, SSH, or containers, install Node.js in that environment.
2. Open the [Payam Resan MCP Marketplace page](https://marketplace.visualstudio.com/items?itemName=payam-resan.payam-resan-mcp),
   select **Install**, open VS Code when prompted, and confirm installation there.
3. Open a trusted project folder in VS Code.
4. Open the Command Palette with `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS), run
   **Payam Resan: Configure API Key**, and enter your account's key in the masked field.
5. Open Copilot in Agent mode and enable the **Payam Resan** MCP tools. Use
   **MCP: List Servers** to review/start the server and inspect connection errors.
6. Ask: “Call Payam Resan's GetAccountInfo and report the environment. Do not send messages.”
   Verify the actual tool call. Sandbox results are simulated.

The extension stores the key in VS Code secret storage and supplies the launch
configuration. To select production or read-and-prepare mode, open user settings,
search for `payamResan`, and restart the MCP server after changes.

For native configuration or another MCP client, use the steps below.

## 1. Install the runtime

Install [Node.js](https://nodejs.org/en/download) **22 or later**. Versions 22 and 24
are covered by the project's checks. npm and npx are included with standard Node.js installations.

Open Command Prompt on Windows or Terminal on macOS/Linux, then run:

```sh
node --version
npm --version
npx --version
```

Each command must print a version. If you use SSH, WSL, or a development container,
install the runtime where the MCP process runs. Restart the client after installing Node.js.

## 2. Select the package source

For a published npm release, use:

```text
npx -y @payam-resan/mcp@0.3.1
```

Confirm that this version is available with `npm view @payam-resan/mcp@0.3.1 version`.
If npm returns `E404`, the requested package or version isn't available from that registry.
For source installation, you need repository read access and
[Git](https://git-scm.com/install/). Use:

```text
npx -y github:Mojeshahr/mcp-sms-webservice
```

For this alternative, replace the package argument in the configurations below with
`github:Mojeshahr/mcp-sms-webservice`. The GitHub command follows the repository's
default branch; the npm example selects an exact release. Neither command starts an HTTP service.

## 3. Add the configuration to your client

### Standard configuration

Use this complete JSON for clients with an `mcpServers` configuration:

```json
{
  "mcpServers": {
    "payam-resan": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@payam-resan/mcp@0.3.1"],
      "env": {
        "PAYAM_RESAN_API_KEY": "YOUR_PAYAM_RESAN_API_KEY",
        "PAYAM_RESAN_ENV": "sandbox"
      }
    }
  }
}
```

Replace the API-key placeholder locally. If the file already has server entries,
add `payam-resan` inside its existing `mcpServers` object and preserve other settings.
Don't commit a configuration containing a real key. An API key belongs in `env`,
not `args` or a chat message. A project `.env` file is not loaded by this server.

### GitHub Copilot in VS Code

1. Open a local folder in VS Code and sign in to Copilot.
2. Select a Copilot session and open the Command Palette with `Ctrl+Shift+P`
   on Windows/Linux or `Cmd+Shift+P` on macOS.
3. Run **MCP: Add Server**, choose **Command (stdio)**, and enter the launch
   command from step 2 above.
4. Name the server `payam-resan` and choose a configuration destination.
5. Edit the entry VS Code creates to include the `env` object from the standard
   configuration, then save.
6. Run **MCP: List Servers**, select `payam-resan`, and start or enable it using
   the available controls. Review any trust request.
7. In Copilot's tool picker, enable the Payam Resan tools for your agent session.

Use the guided workflow to select the destination supported by your installed version.
See [VS Code's connection guide](https://code.visualstudio.com/docs/agent-customization/mcp-servers).

Current native Copilot configurations use `mcpServers` in these locations:

| Scope | File |
|---|---|
| Workspace | `.mcp.json` in the folder opened in VS Code |
| Personal, Windows | `%USERPROFILE%\.copilot\mcp-config.json` |
| Personal, macOS/Linux | `~/.copilot/mcp-config.json` |

A configured `COPILOT_HOME` replaces the personal `.copilot` directory. For remote
sessions, use the execution host's configuration. A project-local `mcp-config.json`
or `.copilot/mcp-config.json` isn't the default personal configuration.

Native Copilot files support `${NAME}` environment references when the variable
is available to the execution host. They don't support editor `${input:...}` prompts
or `envFile`. See the [configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

#### Existing editor-managed configurations

Some VS Code installations use `.vscode/mcp.json` with the `servers` format.
Maintain that format when editing an existing editor-managed connection:

```json
{
  "servers": {
    "payam-resan": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@payam-resan/mcp@0.3.1"],
      "env": {
        "PAYAM_RESAN_API_KEY": "YOUR_PAYAM_RESAN_API_KEY",
        "PAYAM_RESAN_ENV": "sandbox"
      }
    }
  }
}
```

Keep one active definition per connection. For a new Copilot setup, prefer the guided
workflow and the native destination it offers. The configuration formats and forwarding
rules are documented in the [VS Code reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

### Claude Desktop

1. Open **Settings → Developer → Edit Config** when available. This creates or
   opens `claude_desktop_config.json`.
2. Open that file in a text editor, add the standard configuration, and replace
   the API-key placeholder locally.
3. Save, fully quit Claude Desktop, and reopen it.
4. Open a conversation and check the available tools.

If the settings layout differs, use the file location for your system:

| System | Configuration file |
|---|---|
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` |

On Windows, open the parent folder in File Explorer. On macOS, use Finder's
**Go → Go to Folder**. Preserve existing settings and save as `.json`, not `.json.txt`.
See the [local-server setup guide](https://modelcontextprotocol.io/docs/develop/connect-local-servers).

### Cursor

1. Open or create the personal configuration file shown below. Create its parent
   `.cursor` directory if necessary.
2. Add the standard configuration and replace the key placeholder locally.
3. Save, restart the application, and enable the server's tools in an agent session.

| System | Personal configuration file |
|---|---|
| Windows | `%USERPROFILE%\.cursor\mcp.json` |
| macOS/Linux | `~/.cursor/mcp.json` |

For a project-specific configuration, use `.cursor/mcp.json` in that project.
The personal file is in your home directory. See the [client configuration reference](https://cursor.com/docs/context/mcp).

### Claude Code

1. Open your project directory and create or edit `.mcp.json` at its root.
2. Add the standard configuration. Keep any real key out of source control.
3. Start Claude Code from that directory and review the project-server approval.
4. Run `/mcp` inside Claude Code to inspect the connection.

For a shared project file, use `"PAYAM_RESAN_API_KEY": "${PAYAM_RESAN_API_KEY}"`
and provide the variable in the environment that launches Claude Code. This keeps
credentials out of the committed file. See [Claude Code's MCP documentation](https://code.claude.com/docs/en/mcp)
for personal scopes and environment expansion.

## 4. Verify the connection

Ask the assistant:

> Call Payam Resan's GetAccountInfo tool and report the selected environment.
> Do not send any messages.

Inspect the tool call and its result. The default sandbox result is simulated;
it doesn't verify production credentials or balance. The server exposes 26 tools
in normal mode and nine in read-and-prepare mode, subject to client tool selection.

## 5. Configure production or read-and-prepare access

To use a production account, replace the configuration's `env` object with:

```json
{
  "PAYAM_RESAN_API_KEY": "YOUR_PAYAM_RESAN_API_KEY",
  "PAYAM_RESAN_ENV": "production"
}
```

Restart the server and repeat the account-information check. Production requests
use the real account. For read-and-prepare access, add `"PAYAM_RESAN_READONLY": "1"`
to `env`; draft creation remains available, while sending and other restricted tools
are not registered. See the [permissions reference](../README.md#read-and-prepare-mode).

## Troubleshooting

| Symptom | Action |
|---|---|
| Server isn't listed | Confirm the configuration belongs to the active client, workspace, profile, and execution host. Use **MCP: Add Server** in VS Code. |
| npm reports `E404` | Check the package version and registry. Use the GitHub source command if the npm release isn't available. |
| `npx` isn't found or startup reports `ENOENT` | Run `where npx` on Windows or `which npx` on macOS/Linux. Set `command` to its absolute path and restart the client. |
| Server starts and then exits | Open the client's server output and inspect the error. Check Node.js version and environment values. |
| Tools exist but aren't called | Select an agent session, enable the tools, and explicitly request `GetAccountInfo`. |
| API authentication fails | Check the key in local client settings and the selected environment. Never include the key in an issue report. |
| Campaign approval isn't available | The client must support MCP form elicitation. A tool argument can't enable it. |

If Windows cannot launch `npx`, replace the server entry's `command` and `args` with:

```json
{
  "command": "cmd",
  "args": ["/c", "npx", "-y", "@payam-resan/mcp@0.3.1"]
}
```

Retain the existing `env` object. For further support, report the OS, client and
package versions, configuration path, and redacted server error. Exclude credentials,
OTP values, and recipient information.
