const assert = require('node:assert/strict');
const vscode = require('vscode');
const manifest = require('../package.json');
exports.run = async function () {
  const extension = vscode.extensions.getExtension(`${manifest.publisher}.${manifest.name}`);
  assert.ok(extension, 'Extension must be discovered by VS Code');
  await extension.activate();
  assert.equal(extension.isActive, true);
  const commands = await vscode.commands.getCommands(true);
  assert.ok(commands.includes('payamResan.configure'));
  assert.ok(commands.includes('payamResan.removeApiKey'));
  assert.equal(typeof vscode.lm.registerMcpServerDefinitionProvider, 'function');
  const config = vscode.workspace.getConfiguration('payamResan');
  assert.equal(config.get('environment'), 'sandbox');
  assert.equal(config.get('readOnly'), false);
  assert.equal(config.get('maxMessages'), 1000);
  console.log('Payam Resan real extension-host smoke test passed; no credentials or service requests used');
};
