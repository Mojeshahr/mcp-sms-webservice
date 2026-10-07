<div align="center">

<a href="https://payam-resan.com">
  <img src=".github/assets/logo.svg" width="64" height="64" alt="Payam Resan">
</a>

<h1>Payam Resan SMS MCP server</h1>

Connect the <a href="https://payam-resan.com"><b>Payam Resan SMS panel</b></a> to assistants that speak MCP<br>
Eleven tools, one per API method, pointed at the sandbox until you say otherwise

[![API](https://img.shields.io/badge/API-V3-0a7cbd)](https://payam-resan.com)
[![MCP](https://img.shields.io/badge/MCP-stdio-6e5bc6)](https://modelcontextprotocol.io)
[![Node](https://img.shields.io/badge/Node-22%2B-3c873a)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-6e7781)](LICENSE)

<a href="README.md">فارسی</a> · <b>English</b>

</div>

<sub>Ready-made samples for other languages and stacks:
[github.com/Mojeshahr](https://github.com/Mojeshahr).</sub>

---

## What this is

A small program that runs on your own computer and lets your AI assistant work
with your SMS panel.

Once it is installed you stop opening the panel or writing code, and just say
what you want:

> **You:** send the code 457123 to 09121112222
>
> **Assistant:** Sent. The trace id is 687330950172013.
>
> **You:** did it arrive?
>
> **Assistant:** Yes, delivered to the handset at 14:32.

Behind that, the assistant is calling the same SMS web service you have always
used. What changes is that nobody has to build an HTTP request, look up an
error code, or remember which shape the phone number has to be in.

### Why a separate program rather than a plugin

Assistants follow a convention called MCP: any service can ship a small program
that advertises its "tools", and the assistant calls them when it needs to. This
repository is that program for Payam Resan, with eleven tools — one per method
of the web service.

It runs on your machine, not on ours, and your API key never leaves it.

### Who it is for

Anyone for whom sending messages is part of the daily job: verification codes,
customer notices, appointment reminders, delivery follow-ups. And anyone
building something who wants to try the web service out without writing code
first.

## Quick start

### Before you start

You need two things: an account key from the Payam Resan panel, and
[Node 22 or newer](https://nodejs.org). Check Node with:

```bash
node --version
```

### Step 1: open your client's configuration

Each client keeps it somewhere else, and the files are not shaped alike:

| Client | File | Outer key |
|---|---|---|
| Claude Desktop | `Settings → Developer → Edit Config` | `mcpServers` |
| Cursor | `~/.cursor/mcp.json`, or `.cursor/mcp.json` in the project | `mcpServers` |
| VS Code and Copilot | `.vscode/mcp.json` in the project, or `MCP: Open User Configuration` | `servers` |
| Claude Code | `.mcp.json` at the project root | `mcpServers` |

### Step 2: add this block

For Claude Desktop, Cursor and Claude Code:

```json
{
  "mcpServers": {
    "payam-resan": {
      "command": "npx",
      "args": ["-y", "github:Mojeshahr/mcp-sms-webservice"],
      "env": {
        "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX"
      }
    }
  }
}
```

For VS Code, the same thing under a different name and with one extra field:

```json
{
  "servers": {
    "payam-resan": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:Mojeshahr/mcp-sms-webservice"],
      "env": {
        "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX"
      }
    }
  }
}
```

### Step 3: restart the client

Without this, none of the above is seen.

### Step 4: try it

Tell the assistant **"show me my SMS templates"**. If the list comes back, the
connection is up and the key is valid.

With that configuration the server talks to the **sandbox** and no message goes
anywhere. The next section covers sending for real.

### What you do not need to do

**Do not paste this repository's link into the conversation.** An MCP server is
not a web page for the assistant to open. The client runs it as a program on
this machine, and the configuration file is the only way to introduce it.

**Do not install anything.** `npx` fetches and runs the server itself.

**No special command calls the tools.** After the restart, the eleven tools sit
in the assistant's tool list and plain language reaches them. "Send a
verification code to 09121112222" is enough; you never need the tool's name.

## Settings

Everything is configured with environment variables in the same `env` block.
Only the first is required.

| Variable | What it does | Default |
|---|---|---|
| `PAYAM_RESAN_API_KEY` | Your account key from the panel | — |
| `PAYAM_RESAN_ENV` | `production` sends for real | sandbox |
| `PAYAM_RESAN_SENDER` | Default sender line, so you need not name it each time | none |
| `PAYAM_RESAN_MAX_MESSAGES` | Cap on total messages this session | 1000 |
| `PAYAM_RESAN_READONLY` | `1` leaves the sending tools unregistered | off |

### Sandbox or real

The sandbox is the default: you get full responses and real-looking ids, but
nothing reaches a handset and no credit is spent. Set `PAYAM_RESAN_ENV` to
`production` to send for real, and remove the line to go back. Only that exact
string counts — `prod` or any typo means sandbox, because a typo should not send
a real message.

**Restart the client after any change.** Environment variables are fixed when
the server starts, so editing the config file while it is running changes
nothing. This is the most common cause of "I set the key and it still fails".
In VS Code use `Developer: Reload Window`, in Claude Code `/mcp`.

To tell where you are, ask the assistant for your balance: if the answer carries
a `warning` field, you are on the sandbox and every number in it is invented.

### Preview before sending

Sending is irreversible and costs money. Tell the assistant to show you a dry
run first and you will see which numbers, from which line, and how many
messages — with nothing sent.

That is what the `dryRun` flag does, and its validation is identical to a real
send. A green preview means the real one takes the same path.

### Spend cap

Every time the client starts the server the counter resets, and after 1000
messages sending is refused. Each response says how much is left. Change the
number with `PAYAM_RESAN_MAX_MESSAGES`.

The unit is messages, not calls, because one bulk send carries up to 99
recipients. A cap below 99 is allowed and simply means large batches are
refused — which is what setting such a cap asked for.

### If you only want to read status

With `PAYAM_RESAN_READONLY=1` the six sending tools are never registered and the
assistant sees five. A tool that is not in the list is neither called by mistake
nor paying rent in the conversation's context.

### Trace ids

Leave the trace id out and the server mints one, returning it in the response.
Keep it: if a request goes unanswered, handing that id back and asking whether
it registered is the only safe recovery. Sending again risks a duplicate
message to the recipient.

## The tools

| Tool | What it does | Sends |
|---|---|---|
| `AccountInfo` | Credit and active sender lines | no |
| `TokenList` | Templates and their approval status | no |
| `StatusById` | Status by the service's message id | no |
| `StatusByUserTraceId` | Status by your own trace id | no |
| `GetInbox` | Messages received on your lines | no |
| `Send` | Plain send over `GET` | yes |
| `SendBulk` | One text to many recipients, with trace ids | yes |
| `SendMultiple` | A separate text per recipient | yes |
| `SendTokenSingle` | Send a template to one number | yes |
| `SendTokenSingleByQuery` | The same over `GET` | yes |
| `SendTokenMulti` | One template, many recipients | yes |

The first five carry `readOnlyHint` and the six sending tools carry
`destructiveHint`. Clients that ask for confirmation before running a tool read
those hints to know which call spends money.

## Worth knowing early

**The sandbox accepts any key**, including an invalid one, and still returns
invented credit — so you cannot use it to check a key. The only tool that really
checks one is `TokenList`; if it returns your templates, the key is good.

**Credit is reported in «واحد» (units).** The service does not name a currency,
so the balance response carries `creditUnit` and the assistant will not invent
rials or tomans.

**Phone numbers can be any shape.** `09121112222`, `+989121112222` and Persian
digits are all accepted and converted. The response says what became what.

**`TokenList` is the one tool that needs a production key.** The method is not
implemented on the sandbox, so it always reads from production. It sends nothing
and spends no credit.

## Key safety

The key is a secret, and it belongs in an environment variable in the client's
configuration, not in the conversation. No tool here takes the key as an
argument, precisely so the assistant never asks you to type it into a chat.

`Send` and `SendTokenSingleByQuery` are `GET` methods that put the key in the
URL, where it is recorded in web server logs and in the `Referer` header. For
production work, prefer `SendBulk` and `SendTokenSingle`.

If a key leaks, issue a new one from the panel. A deleted key does not come
back.

## Building from the repository

```bash
git clone https://github.com/Mojeshahr/mcp-sms-webservice.git
cd mcp-sms-webservice
npm install
npm run build
```

`dist/` is committed so that installing straight from GitHub works with no
extra tooling.

Run the tests with `npm test`. One of them spawns the built server as a real
process and checks that its standard output carries nothing but JSON-RPC — the
failure that otherwise reaches you as a bare "connection failed".

## Layout

| Path | What it holds |
|---|---|
| `src/tools/` | one file per API method |
| `src/server.ts` | building the server and registering tools, transport-free |
| `src/client.ts` | the call, the server choice, the response envelope |
| `src/codes.ts` | error and status texts. Generated, never hand-written |
| `src/icon.ts` | the server icon, from `logo.svg`. Generated |
| `test/` | the tests, including a schema snapshot per tool |
| `spec/v3/` | the copy of the OpenAPI description this build derives from |
| `tools/` | scripts that vendor the spec and generate `codes.ts` |

## Documentation and support

The full guide to the web service is at
[docs.payam-resan.com](https://docs.payam-resan.com), and the machine-readable
OpenAPI description is in
[sms-webservice-spec](https://github.com/Mojeshahr/sms-webservice-spec).

Question or bug? [Open an issue](https://github.com/Mojeshahr/mcp-sms-webservice/issues)
or contact [support](https://payam-resan.com).

## License

Released under the MIT license. Full text in [`LICENSE`](LICENSE).

<br>
<div align="center">
  <sub>
    <img src=".github/assets/logo.svg" width="16" height="16" alt="" align="top">
    &nbsp;<b>Payam Resan SMS Panel - Moje Shahr</b>&nbsp;
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/mojeshahr-dark.svg">
      <img src=".github/assets/mojeshahr-light.svg" width="16" height="16" alt="" align="top">
    </picture>
  </sub>
  <br>
  <sub>
    <a href="https://payam-resan.com">payam-resan.com</a>
    &nbsp;·&nbsp;
    <a href="https://mojeshahr.ir">mojeshahr.ir</a>
  </sub>
</div>
