const path = require('node:path');
const { runTests } = require('@vscode/test-electron');

// Terminal hosts can set this flag for their own Electron-based CLI.
// The test executable must start a real VS Code extension host instead.
delete process.env.ELECTRON_RUN_AS_NODE;
delete process.env.VSCODE_IPC_HOOK_CLI;

const options = {
  version: '1.150.0',
  extensionDevelopmentPath: path.resolve(__dirname, '..'),
  extensionTestsPath: path.resolve(__dirname, 'host.cjs'),
  launchArgs: [
    '--disable-extensions', '--disable-workspace-trust', '--skip-welcome',
    '--skip-release-notes', '--no-sandbox', '--disable-gpu'
  ]
};
if (process.env.PAYAM_VSCODE_EXECUTABLE) options.vscodeExecutablePath = process.env.PAYAM_VSCODE_EXECUTABLE;
runTests(options).catch(error => { console.error(error); process.exitCode = 1; });
