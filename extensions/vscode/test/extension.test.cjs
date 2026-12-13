const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const KEY = 'payamResan.apiKey';
const SAMPLE = 'local-test-placeholder';

function harness({ key, user = {}, workspace = {}, trusted = true, input } = {}) {
  const state = { provider: undefined, commands: new Map(), messages: [], inputs: [], executed: [], refreshes: 0, reads: 0 };
  const secrets = new Map(key === undefined ? [] : [[KEY, key]]);
  let secretChanged, configurationChanged, trustGranted;
  const disposable = { dispose() {} };
  const vscode = {
    EventEmitter: class {
      event = () => disposable;
      fire() { state.refreshes++; }
      dispose() {}
    },
    McpStdioServerDefinition: class {
      constructor(label, command, args, env, version) { Object.assign(this, { label, command, args, env, version }); }
    },
    lm: { registerMcpServerDefinitionProvider(id, provider) { state.providerId = id; state.provider = provider; return disposable; } },
    workspace: {
      isTrusted: trusted,
      getConfiguration(section) {
        assert.equal(section, 'payamResan');
        return { inspect(name) { return { globalValue: user[name], workspaceValue: workspace[name] }; } };
      },
      onDidChangeConfiguration(callback) { configurationChanged = callback; return disposable; },
      onDidGrantWorkspaceTrust(callback) { trustGranted = callback; return disposable; }
    },
    commands: {
      registerCommand(name, callback) { state.commands.set(name, callback); return disposable; },
      async executeCommand(...args) { state.executed.push(args); }
    },
    window: {
      async showInputBox(options) { state.inputs.push(options); return input; },
      async showInformationMessage(...args) { state.messages.push(args); },
      async showWarningMessage(...args) { state.messages.push(args); }
    }
  };
  const context = {
    subscriptions: [],
    secrets: {
      async get(name) { state.reads++; return secrets.get(name); },
      async store(name, value) { secrets.set(name, value); secretChanged({ key: name }); },
      async delete(name) { secrets.delete(name); secretChanged({ key: name }); },
      onDidChange(callback) { secretChanged = callback; return disposable; }
    }
  };
  const exports = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dist/extension.js'), 'utf8'), {
    exports,
    require(name) { assert.equal(name, 'vscode'); return vscode; }
  });
  exports.activate(context);
  return { state, secrets, vscode, context, changed: () => configurationChanged({ affectsConfiguration: name => name === 'payamResan' }), grantTrust() { vscode.workspace.isTrusted = true; trustGranted(); } };
}

test('discovery without a key is noninteractive and exposes no server', async () => {
  const h = harness();
  assert.equal((await h.state.provider.provideMcpServerDefinitions()).length, 0);
  assert.equal(h.state.inputs.length, 0);
  assert.equal(h.state.messages.length, 0);
});

test('default definition pins public npm and supplies the secret only in the environment', async () => {
  const h = harness({ key: SAMPLE });
  const [server] = await h.state.provider.provideMcpServerDefinitions();
  assert.equal(h.state.providerId, 'payam-resan.server');
  assert.equal(server.command, 'npx');
  assert.equal(server.args.join(' '), '-y @payam-resan/mcp@0.3.1');
  assert.equal(server.env.PAYAM_RESAN_API_KEY, SAMPLE);
  assert.equal(server.env.PAYAM_RESAN_ENV, 'sandbox');
  assert.equal(server.env.PAYAM_RESAN_READONLY, '0');
  assert.equal(server.env.PAYAM_RESAN_MAX_MESSAGES, '1000');
  assert.equal(server.env.PAYAM_RESAN_SENDER, undefined);
  assert.equal(JSON.stringify([server.label, server.command, server.args, server.version, h.state.messages]).includes(SAMPLE), false);
});

test('workspace overrides cannot choose production or change launch settings', async () => {
  const h = harness({ key: SAMPLE, workspace: { environment: 'production', readOnly: true, maxMessages: 999999, sender: 'untrusted' } });
  const [server] = await h.state.provider.provideMcpServerDefinitions();
  assert.equal(server.env.PAYAM_RESAN_ENV, 'sandbox');
  assert.equal(server.env.PAYAM_RESAN_READONLY, '0');
  assert.equal(server.env.PAYAM_RESAN_MAX_MESSAGES, '1000');
  assert.equal(server.env.PAYAM_RESAN_SENDER, undefined);
});

test('explicit user production, read-and-prepare and a zero cap are preserved', async () => {
  const h = harness({ key: SAMPLE, user: { environment: 'production', readOnly: true, maxMessages: 0, sender: ' 3000xxxx ' } });
  const [server] = await h.state.provider.provideMcpServerDefinitions();
  assert.equal(server.env.PAYAM_RESAN_ENV, 'production');
  assert.equal(server.env.PAYAM_RESAN_READONLY, '1');
  assert.equal(server.env.PAYAM_RESAN_MAX_MESSAGES, '0');
  assert.equal(server.env.PAYAM_RESAN_SENDER, '3000xxxx');
});

test('only exact production selects the live environment', async () => {
  for (const environment of ['Production', 'production ', 'other']) {
    const h = harness({ key: SAMPLE, user: { environment } });
    assert.equal((await h.state.provider.provideMcpServerDefinitions())[0].env.PAYAM_RESAN_ENV, 'sandbox');
  }
});

test('invalid caps block launch and do not echo user input', async () => {
  for (const maxMessages of [-1, 0.5, 'secret-like-invalid-value', Number.MAX_SAFE_INTEGER + 1]) {
    const h = harness({ key: SAMPLE, user: { maxMessages } });
    await assert.rejects(h.state.provider.provideMcpServerDefinitions(), error => {
      assert.match(error.message, /nonnegative safe integer/);
      assert.equal(error.message.includes(SAMPLE), false);
      assert.equal(error.message.includes('secret-like-invalid-value'), false);
      return true;
    });
  }
});

test('setup uses a masked field, stores a trimmed secret, and never puts it in notifications', async () => {
  const h = harness({ input: ` ${SAMPLE} ` });
  await h.state.commands.get('payamResan.configure')();
  assert.equal(h.state.inputs[0].password, true);
  assert.equal(h.secrets.get(KEY), SAMPLE);
  assert.equal(h.state.refreshes, 1);
  assert.equal(JSON.stringify(h.state.messages).includes(SAMPLE), false);
  assert.equal(h.state.inputs[0].validateInput(''), 'Enter a nonempty API key on one line.');
});

test('cancellation and invalid inputs preserve the existing credential', async () => {
  for (const input of [undefined, '', '  ', 'a\nb', 'a\0b']) {
    const h = harness({ key: SAMPLE, input });
    await h.state.commands.get('payamResan.configure')();
    assert.equal(h.secrets.get(KEY), SAMPLE);
    assert.equal(h.state.refreshes, 0);
  }
});

test('an untrusted workspace cannot read the stored key or prompt for it', async () => {
  const h = harness({ key: SAMPLE, trusted: false, input: 'replacement' });
  assert.equal((await h.state.provider.provideMcpServerDefinitions()).length, 0);
  await h.state.commands.get('payamResan.configure')();
  assert.equal(h.state.reads, 0);
  assert.equal(h.state.inputs.length, 0);
  assert.equal(h.secrets.get(KEY), SAMPLE);
  h.grantTrust();
  assert.equal((await h.state.provider.provideMcpServerDefinitions()).length, 1);
});

test('key removal withdraws the definition and warns about existing processes', async () => {
  const h = harness({ key: SAMPLE });
  await h.state.commands.get('payamResan.removeApiKey')();
  assert.equal(h.secrets.has(KEY), false);
  assert.equal((await h.state.provider.provideMcpServerDefinitions()).length, 0);
  assert.match(h.state.messages[0][0], /Stop any running/);
});

test('setting changes invalidate the advertised definition version', async () => {
  const h = harness({ key: SAMPLE });
  const before = (await h.state.provider.provideMcpServerDefinitions())[0].version;
  h.changed();
  const after = (await h.state.provider.provideMcpServerDefinitions())[0].version;
  assert.notEqual(before, after);
});
