import * as vscode from 'vscode';

const KEY = 'payamResan.apiKey';
const MCP_VERSION = '0.3.1';

// Read user/remote-user settings only. A repository must never select the live
// account or change the launch request that receives the stored credential.
function userSetting<T>(name: string, fallback: T): T {
  return vscode.workspace.getConfiguration('payamResan').inspect<T>(name)?.globalValue ?? fallback;
}

export function activate(context: vscode.ExtensionContext): void {
  const changed = new vscode.EventEmitter<void>();
  let revision = 0;
  const refresh = () => { revision++; changed.fire(); };

  context.subscriptions.push(changed);
  context.subscriptions.push(vscode.lm.registerMcpServerDefinitionProvider('payam-resan.server', {
    onDidChangeMcpServerDefinitions: changed.event,
    async provideMcpServerDefinitions() {
      if (!vscode.workspace.isTrusted) return [];
      const key = await context.secrets.get(KEY);
      if (!key) return [];

      const environment = userSetting<string>('environment', 'sandbox') === 'production' ? 'production' : 'sandbox';
      const readOnly = userSetting<boolean>('readOnly', false) === true;
      const maxMessages = userSetting<number>('maxMessages', 1000);
      if (!Number.isSafeInteger(maxMessages) || maxMessages < 0) {
        throw new Error('Payam Resan: Max Messages must be a nonnegative safe integer in user settings.');
      }
      const sender = userSetting<string>('sender', '');
      if (typeof sender !== 'string') throw new Error('Payam Resan: Sender must be a string in user settings.');
      const env: Record<string, string> = {
        PAYAM_RESAN_API_KEY: key,
        PAYAM_RESAN_ENV: environment,
        PAYAM_RESAN_READONLY: readOnly ? '1' : '0',
        PAYAM_RESAN_MAX_MESSAGES: String(maxMessages)
      };
      if (sender.trim()) env.PAYAM_RESAN_SENDER = sender.trim();
      return [new vscode.McpStdioServerDefinition(
        'Payam Resan', 'npx', ['-y', `@payam-resan/mcp@${MCP_VERSION}`], env, `${MCP_VERSION}-${revision}`
      )];
    }
  }));

  context.subscriptions.push(vscode.commands.registerCommand('payamResan.configure', async () => {
    if (!vscode.workspace.isTrusted) {
      await vscode.window.showWarningMessage('Trust this workspace before configuring Payam Resan.');
      return;
    }
    const key = await vscode.window.showInputBox({
      title: 'Payam Resan API Key',
      prompt: 'Stored in VS Code secret storage and supplied only to the local MCP server. Never enter it in chat.',
      password: true,
      ignoreFocusOut: true,
      validateInput: value => value.trim() && !/[\x00-\x1f\x7f]/.test(value) ? undefined : 'Enter a nonempty API key on one line.'
    });
    if (key === undefined) return;
    if (!key.trim() || /[\x00-\x1f\x7f]/.test(key)) return;
    await context.secrets.store(KEY, key.trim());
    const environment = userSetting<string>('environment', 'sandbox') === 'production' ? 'production' : 'sandbox';
    const message = environment === 'production'
      ? 'Payam Resan API key saved. Production is selected in user settings. Restart the MCP server to apply changes.'
      : 'Payam Resan API key saved. Sandbox returns simulated data. Enable Payam Resan in Copilot; restart the MCP server after changes.';
    const choice = await vscode.window.showInformationMessage(message, 'Open Settings');
    if (choice === 'Open Settings') await vscode.commands.executeCommand('workbench.action.openSettings', 'payamResan');
  }));

  context.subscriptions.push(vscode.commands.registerCommand('payamResan.removeApiKey', async () => {
    await context.secrets.delete(KEY);
    await vscode.window.showInformationMessage('Payam Resan API key removed from secret storage. Stop any running Payam Resan server using MCP: List Servers.');
  }));
  context.subscriptions.push(context.secrets.onDidChange(event => { if (event.key === KEY) refresh(); }));
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
    if (event.affectsConfiguration('payamResan')) refresh();
  }));
  context.subscriptions.push(vscode.workspace.onDidGrantWorkspaceTrust(refresh));
}
