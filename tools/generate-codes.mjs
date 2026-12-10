#!/usr/bin/env node
// Offline generation: wire schemas and code tables from the vendored V4 contract.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const spec = parse(read('spec/v4/openapi.yaml'));
const operations = [];
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [verb, operation] of Object.entries(methods)) {
    if (!['get', 'post'].includes(verb)) continue;
    const request = verb === 'post'
      ? operation.requestBody.content['application/json'].schema
      : { type: 'object', properties: Object.fromEntries(operation.parameters
          .filter(p => p.in === 'query').map(p => [p.name, p.schema])),
          required: operation.parameters.filter(p => p.in === 'query' && p.required).map(p => p.name) };
    operations.push({ path: path.slice(1), verb: verb.toUpperCase(),
      summary: operation.summary, description: operation.description, request,
      response: operation.responses['200'].content['application/json'].schema });
  }
}
const tables = {};
for (const name of ['error-codes', 'status-codes', 'template-status', 'campaign-status',
  'campaign-filter-status', 'campaign-recipient-status']) {
  tables[name] = parse(read(`spec/v4/codes/${name}.yaml`)).codes;
}
const header = '// Generated from spec/v4; do not edit. Run npm run codes.\n';
const outputs = {
  'src/contract.ts': header + 'export const contract: Record<string, unknown> = ' +
    JSON.stringify({ schemas: spec.components.schemas, operations }, null, 2) + ';\n',
  'src/codes.ts': header + `export interface CodeInfo {
  code: number;
  name?: string | null;
  fa: string;
  cause?: string | null;
  action?: string | null;
  retry?: string | null;
  description?: string;
  disposition?: string | null;
  sendable?: boolean | null;
  [key: string]: unknown;
}
export const codeTables: Record<string, CodeInfo[]> = ${JSON.stringify(tables, null, 2)};
export function describeCode(table: string, code: number): CodeInfo | undefined {
  return codeTables[table]?.find(row => row.code === code);
}
`,
};
for (const [path, output] of Object.entries(outputs)) {
  if (process.argv.includes('--check')) {
    if (read(path) !== output) throw new Error(`${path} differs from spec/v4; run npm run codes`);
  } else writeFileSync(new URL(path, root), output);
}
