# Payam Resan MCP for VS Code

[فارسی](README.fa.md)

Use Payam Resan's 26 API V4 tools from GitHub Copilot: SMS, voice OTP, contacts,
campaign drafts, approved campaign execution, and reports.

## Set up

1. Install [Node.js 22 or later](https://nodejs.org/en/download) where VS Code runs
   extensions. For WSL, SSH, or containers, install Node.js in that environment.
2. Install **Payam Resan MCP** and open a trusted local project in VS Code 1.102+.
3. Open the Command Palette (`Ctrl+Shift+P`, or `Cmd+Shift+P` on macOS), run
   **Payam Resan: Configure API Key**, and enter your own key in the masked field.
4. Open Copilot in Agent mode and enable the **Payam Resan** MCP tools. Use
   **MCP: List Servers** to review/start the server and inspect any connection error.
5. Ask: “Call Payam Resan's GetAccountInfo and report the environment. Do not send messages.”
   Confirm that Copilot actually calls the tool.

The extension starts `npx -y @payam-resan/mcp@0.3.1`. No clone, build, npm account,
or npm token is needed. The first launch downloads the public package. Allow the
client's server trust request after reviewing the command.

> **Note:** Sandbox is the default. Its results are simulated and don't establish
> your actual balance, delivery status, template approval, or key validity.

## Credentials and settings

The extension stores the key in VS Code's encrypted secret storage. It passes the
key in `PAYAM_RESAN_API_KEY` to the server process; it doesn't write it to project
JSON, settings, command arguments, or logs. Copilot and the MCP server need the
credential to access your account. Never paste it into chat.

Open **Preferences: Open User Settings**, search for `payamResan`, and configure:

| Setting | Default | Purpose |
|---|---|---|
| Environment | `sandbox` | Select `production` explicitly to access your live account. |
| Read Only | Off | Register nine query/preparation tools, including real campaign draft creation. |
| Sender | Empty | Optional default sender, such as `3000xxxx`. |
| Max Messages | `1000` | Nonnegative recipient-message cap per server process, including sandbox sends; not a rial limit. |

Only user/remote-user values are used. Workspace settings cannot select production
or change these launch settings. Restart the MCP server after a key or setting
change. To remove the stored key, run **Payam Resan: Remove API Key**, then stop any
running Payam Resan server.

Read-and-prepare mode excludes sends, inbox consumption, contact changes, campaign
finalization, and submission. Human approval cannot enable an excluded operation.
Campaign finalization and direct submission require an active client's MCP form
approval; clients or modes without that capability refuse execution.

## Troubleshooting

- **No server appears:** configure the key in this execution host and open a trusted workspace.
- **`npx` isn't found:** install Node.js 22+ on the extension host, then restart VS Code.
- **Tools aren't available in Copilot:** enable the server/tools in the active session.
  Connected-editor definitions depend on the client's forwarding support. Copilot CLI
  and other standalone clients need their own [native configuration](https://github.com/Mojeshahr/mcp-sms-webservice/blob/main/docs/installation.en.md).
- **A send times out:** query delivery status by its trace ID before retrying.
- **Need help:** use [Payam Resan support](https://payam-resan.com/contact/).

The extension configures a local stdio server. SMS API requests run from that
server to the selected Payam Resan environment. Installing the extension sends no SMS.
