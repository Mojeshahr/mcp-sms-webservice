# Contributing

Maintainer notes for this repository: the rules that keep it consistent with the
other repositories in this organisation and with the documentation site.

If you came here to use this repository rather than change it, read `AGENTS.md`
instead.

## Rule one: the spec is the source, and it is vendored

`spec/v3/` is a copy of `sms-webservice-spec`, and `spec/SOURCE` records the
revision it came from. Nothing here reads the network at build time, so a build
from any checkout produces the same tool descriptions.

To take a newer spec:

```bash
./tools/update-spec.sh          # copies specs/v3 and rewrites spec/SOURCE
node tools/generate-codes.mjs   # rebuilds src/codes.ts
```

Read the diff before committing. A change in the spec is a change in what the
server tells the model.

## Rule two: src/codes.ts is generated

The error, status and template tables come from `spec/v3/codes/*.yaml`. Editing
`src/codes.ts` by hand is pointless: the next generator run reverts it, and
`npm run build` fails first, because `prebuild` runs the drift check.

If a code's wording is wrong, fix it in the spec repository, vendor the spec
again, and regenerate.

## Rule three: stdout belongs to the protocol

On the stdio transport, standard output carries the JSON-RPC messages. A single
`console.log` corrupts the stream and the client drops the connection. Anything
meant for a person goes to `stderr`.

## Rule four: the sandbox is the default, and only one method escapes it

With `PAYAM_RESAN_ENV` unset the server talks to `V3SandBox`. Any value other
than `production` keeps it there, deliberately: a typo must not send a real
message.

`TokenList` is the exception. The sandbox does not implement it and answers
`404`, so that one tool always calls production. The spec exempts it from the
credit check and it sends nothing, so this costs nothing, but it does mean
`TokenList` needs a key that is valid on production even in sandbox mode. Its
failure path says so, because otherwise a test key produces a bare
`ApiKey نادرست است` while every other tool works.

## Rule five: tool descriptions are written for a model

They are the reason this repository is not a generated wrapper. Each one says
what the method does, when **not** to reach for it, and the trap that comes
with it. Two pairs need that care:

- `Send` and `SendBulk` do the same job. `SendBulk` keeps the key out of the
  URL and accepts a trace id, so its description says to prefer it.
- `SendTokenSingle` and `SendTokenSingleByQuery` sit on one path and differ
  only by verb. Without an explicit steer, a model picks between them at
  random, and the `GET` one writes the one-time password into the web server
  log.

## Rule six: what the model gets back

Service field names stay exactly as the service spells them, including `Form`
in the inbox answer, which is the service's own typo. Fields this server adds
start with a lowercase letter: `warning`, `server`, `note`, `normalized`,
`meaning`, `action`, `disposition`, `sendable`, `creditUnit`.

Every sandbox answer carries `warning`, ahead of the data, and `reply.ts` is
what puts it there so that no tool can forget it. One did: the read tools had
no warning at first, and an assistant duly reported the sandbox's invented
credit as the customer's real balance.

Credit is reported in `واحد`. The service names no currency, so an assistant
asked about the balance invents one unless the answer carries the unit.

Ids are always strings, in and out. Fifteen-digit ids survive a `double`
today, but an id that does not is refused rather than sent with a digit
changed.

A failed call returns `isError`. The service answers `200` to everything,
including a wrong key, so `Success` is the only signal that means anything.

## Secrets

The key comes from `PAYAM_RESAN_API_KEY` in the environment and is never a tool
argument, so an assistant has no way to ask for it in a conversation. No key,
no real phone number and no customer name belongs in a file here. Example
numbers are `9121112222` upward and the example key is `123456-XXXXXXXXXXXXXXX`.

## Before every commit

```bash
npm run build     # runs the drift check, then tsc
```

`dist/` is committed. Installing from GitHub with `npx github:...` runs the
built files directly, so a commit whose `dist/` does not match `src/` ships
broken.

Test against `V3SandBox` first. It answers like production but sends nothing,
and it is a simulator: fixed credit, invented sender lines, and every id
reported as delivered. Anything about account behaviour has to be confirmed on
production, one message at a time.

## Git

Semantic messages, `type(scope): subject`, with no explanatory body and no
attribution trailer. Commits here are authored as Payam Resan.
