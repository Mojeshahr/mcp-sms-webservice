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

<sub>Ready-made examples for your language are here too:
[github.com/Mojeshahr](https://github.com/Mojeshahr).</sub>

---

## What it does

Assistants such as Claude Desktop, Cursor and the editor extensions can call
external tools. This server gives them eleven tools wired to the SMS web
service, so someone can say "check what happened to this message" or "send a
verification code to this number" without building an HTTP request.

The server runs on your own machine, and the account key never leaves it.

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

## Sandbox or real

The sandbox is the default. You get a full response and a message id, but
nothing reaches anyone and no credit is spent.

**Turning real sending on.** Add one line to `env`:

```json
"env": {
  "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX",
  "PAYAM_RESAN_ENV": "production"
}
```

**Turning it off.** Remove that line. Any other value also keeps the server on
the sandbox, because only the exact string `production` is accepted and both
`prod` and `Productoin` mean sandbox. Removing the line is plainer, and it
stops anyone wondering whether some other value might work.

**Restart the client after any change.** The MCP server is a process the client
starts, and its environment is fixed at that moment. Editing the configuration
file does nothing to a process that is already running, which is the usual
reason behind "I fixed the key and it still fails" and "I set `production` and
it still sends nothing". In VS Code, `Developer: Reload Window`; in Claude
Code, the `/mcp` command.

**How to tell where you are.** Call `AccountInfo` and look for a `warning`
field. If it is there, you are on the sandbox and every number in that answer
is invented. If it is not, you are on production and every send from now on is
real.

**Do not test the key with `AccountInfo`.** The sandbox accepts any key at all,
invalid ones included, and still returns its invented credit. The only tool
that really checks the key is `TokenList`, because it always reads from
production. If your templates come back, the key is good.

## Four brakes on sending

Sending is irreversible and costs money. Four things stand in the way of a
mistake, and none of them changes the default behaviour for someone who
configures nothing.

**One: preview with `dryRun`.** Every one of the six sending tools takes a
`dryRun` flag. With it, no request reaches the service and no credit is spent;
you see what the recipient numbers normalise to, how many messages that is, and
which line they would go from. Validation is identical, so a green preview
means the real send takes the same path.

**Two: automatic trace ids.** Leave `userTraceId` out and the server mints one,
returning it in the response. This is the only safe recovery from a request
that never answered: instead of resending — which risks a duplicate message to
the recipient — hand the same id to `StatusByUserTraceId` and find out whether
it registered. `Send`, `SendTokenSingle` and `SendTokenSingleByQuery` accept no
trace id at all; that is the service's own limitation, and it is why `SendBulk`
is the recommended method.

**Three: a spend cap.** Each server process sends at most 1000 messages and
then refuses. Every send response reports what has been spent and what is left.

```json
"env": {
  "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX",
  "PAYAM_RESAN_MAX_MESSAGES": "300"
}
```

The unit is messages, not calls. The counter resets when the client restarts
the server, and restarting is something a person does.

Any non-negative integer is allowed, small ones included. One `SendBulk`
carries up to 99 recipients, so with a cap of 30 a large batch is refused — but
that is precisely what setting a cap of 30 asked for. The server says so in its
startup line, and the refusal tells the model how many recipients still fit.
Zero means no sending at all; if that is the intent, `PAYAM_RESAN_READONLY`
says it more plainly.

**Four: read-only mode.** If this installation only ever reads status and
credit, do not register the sending tools at all:

```json
"env": {
  "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX",
  "PAYAM_RESAN_READONLY": "1"
}
```

The assistant then sees five tools instead of eleven. A tool that is not in the
list is neither called nor paying rent in the conversation's context.

## A default sender line

If you always send from one line, set it once:

```json
"env": {
  "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX",
  "PAYAM_RESAN_SENDER": "30004040"
}
```

The `sender` argument then becomes optional and falls back to this line. Pass a
different line any time and it wins. Without the variable, every send must name
its own line and the assistant is never free to guess one.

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

## Things worth knowing before they cost you an afternoon

**The sandbox is a simulator, not a mirror of your account.** Its credit is a
fixed number, its sender lines are invented, any id you ask about comes back as
delivered, and it accepts an invalid key. It is right for checking the shape of
a request and its answer; account logic has to be checked against production.
Every answer from it carries a `warning` field saying its values are made up.

**Credit is counted in `واحد`, units.** The service names no currency, so the
`AccountInfo` answer carries `creditUnit` and an assistant has no reason to
invent one.

**`TokenList` always reads from production.** The method is not implemented on
the sandbox and answers `404`, so even in sandbox mode the request goes to
production and the answer says so. It sends nothing and spends no credit, but
it is the one tool that needs a key valid on the production server.

**Ids are strings, not numbers.** The service's ids are fifteen digits, and a
trip through a floating point number changes the last one. Tool inputs and
outputs are both strings, and an id outside the safe range is refused rather
than sent with a digit altered.

**Template values are ordered by placeholder number.** The first array item
lands in `{1}` and the second in `{2}`, even when the template text starts with
`{2}`.

**Send a trace id with every recipient.** After a timeout or error `100`, do
not blindly send again: the message may well have been registered. With a trace
id, `StatusByUserTraceId` says whether it was. That is the only safe route, and
`Send` has no such field while `SendBulk` does.

**Give the number in whatever shape you have.** `09121112222`,
`+989121112222` and Persian digits are all accepted and converted to what the
service expects. The answer tells you what was converted into what.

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
