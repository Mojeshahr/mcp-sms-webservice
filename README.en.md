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

Add this to your MCP client's configuration:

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

Restart the client and ask the assistant to call `AccountInfo`. If the credit
and the sender lines come back, both the key and the connection are fine.

With that configuration the server talks to the **sandbox**, and no message
goes anywhere.

## Sending for real

Until `PAYAM_RESAN_ENV` is set, every send lands on the sandbox: you get a full
response and a message id, but nothing is delivered and no credit is spent.
Every tool answer says which server it ran against.

To send for real:

```json
"env": {
  "PAYAM_RESAN_API_KEY": "123456-XXXXXXXXXXXXXXX",
  "PAYAM_RESAN_ENV": "production"
}
```

Any other value, including a typo, stays on the sandbox. A typo should not send
a real message.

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
fixed number, its sender lines are invented, and any id you ask about comes
back as delivered. It is right for checking the shape of a request and its
answer; account logic has to be checked against production.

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

## Layout

| Path | What it holds |
|---|---|
| `src/tools/` | one file per API method |
| `src/client.ts` | the call, the server choice, the response envelope |
| `src/codes.ts` | error and status texts. Generated, never hand-written |
| `spec/v3/` | the copy of the OpenAPI description this build derives from |
| `tools/` | scripts that vendor the spec and generate `codes.ts` |

## Documentation and support

The full web service guide is at
[docs.payam-resan.com](https://docs.payam-resan.com). The machine-readable
OpenAPI description lives in
[sms-webservice-spec](https://github.com/Mojeshahr/sms-webservice-spec).

## License

Released under the MIT license. Full text in [`LICENSE`](LICENSE).
