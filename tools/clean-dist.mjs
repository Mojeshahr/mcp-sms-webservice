import { rmSync } from 'node:fs';
// tsc does not remove outputs for deleted source files. Never ship V3 leftovers.
rmSync(new URL('../dist/', import.meta.url), { recursive: true, force: true });
