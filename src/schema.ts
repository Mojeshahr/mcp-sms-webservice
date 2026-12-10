import { z } from 'zod';
import { contract } from './contract.js';
import { defaultSender } from './config.js';

export interface WireSchema {
  $ref?: string;
  type?: string | string[];
  properties?: Record<string, WireSchema>;
  required?: string[];
  items?: WireSchema;
  anyOf?: WireSchema[];
  enum?: number[];
  description?: string;
  pattern?: string;
  minItems?: number;
  maxItems?: number;
  maxLength?: number;
}
export interface Operation {
  path: string;
  verb: 'GET' | 'POST';
  summary: string;
  description: string;
  request: WireSchema;
  response: WireSchema;
}
export const operations = contract['operations'] as Operation[];
const definitions = contract['schemas'] as Record<string, WireSchema>;
export function resolve(schema: WireSchema): WireSchema {
  if (!schema.$ref) return schema;
  const found = definitions[schema.$ref.split('/').at(-1) ?? ''];
  if (!found) throw new Error(`Unknown contract reference: ${schema.$ref}`);
  return found;
}
const canonical = (name: string) => name[0]!.toLowerCase() + name.slice(1);
const phoneFields = new Set(['sender', 'destination', 'mobile']);
const requiredInputs = new Set(['text', 'destination', 'mobile', 'code', 'templateKey',
  'campaignId', 'groupId', 'contacts', 'mobiles', 'ids', 'userTraceIds', 'name', 'title', 'p']);

// Small, fail-closed adapter for the schema vocabulary used by the vendored spec.
// Request and result schemas therefore cannot silently lose newly documented fields.
export function wireZod(given: WireSchema, input = false, field = '', voice = false): z.ZodType {
  const schema = resolve(given);
  if (schema.anyOf) {
    const variants = schema.anyOf.map(item => wireZod(item, input, field, voice));
    return z.union(variants as [z.ZodType, z.ZodType, ...z.ZodType[]]);
  }
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  const type = types.find(item => item !== 'null');
  let value: z.ZodType;
  if (input && phoneFields.has(field) && type !== 'object' && type !== 'array') value = z.string().min(1);
  else if (schema.enum) {
    const literals = schema.enum.map(n => z.literal(n));
    value = literals.length > 1 ? z.union([literals[0]!, literals[1]!, ...literals.slice(2)])
      : literals[0] ?? z.never();
  }
  else if (type === 'object') value = input ? z.object(inputFields(schema, voice)).strict()
    : z.object(Object.fromEntries(Object.entries(schema.properties ?? {}).map(([key, child]) =>
      [key, schema.required?.includes(key) ? wireZod(child) : wireZod(child).optional()]))).passthrough();
  else if (type === 'array') {
    let array = z.array(wireZod(schema.items!, input, field === 'mobiles' || field === 'recipients' ? 'mobile' : '', voice));
    if (input) array = array.min(Math.max(schema.minItems ?? 0,
      ['contacts', 'mobiles', 'ids', 'userTraceIds'].includes(field) ? 1 : 0));
    if (schema.maxItems !== undefined) array = array.max(schema.maxItems);
    value = array;
  } else if (type === 'string') {
    let string = z.string();
    if (input && requiredInputs.has(field)) string = string.min(1);
    if (schema.pattern) string = string.regex(new RegExp(schema.pattern));
    if (schema.maxLength !== undefined) string = string.max(schema.maxLength);
    if (input && field === 'userTraceId') string = string.regex(/^\d+$/, 'شناسه پیگیری باید رشته عددی باشد.');
    if (input && field === 'code') string = string.regex(/^[0-9۰-۹٠-٩]{4,8}$/, 'کد باید ۴ تا ۸ رقم باشد.');
    value = string;
  } else if (type === 'integer') value = z.number().int().safe();
  else if (type === 'number') value = z.number();
  else if (type === 'boolean') value = z.boolean();
  else if (types.includes('null')) return z.null();
  else throw new Error(`Unsupported V4 schema: ${JSON.stringify(schema)}`);
  if (types.includes('null')) value = value.nullable();
  if (schema.description) value = value.describe(schema.description);
  return value;
}
export function inputFields(schema: WireSchema, voice = false): Record<string, z.ZodType> {
  const shape: Record<string, z.ZodType> = {};
  for (const [wireName, child] of Object.entries(resolve(schema).properties ?? {})) {
    const name = canonical(wireName);
    if (name === 'apiKey') continue;
    let value = wireZod(child, true, name, voice);
    const required = resolve(schema).required?.includes(wireName) || requiredInputs.has(name) ||
      (name === 'sender' && !defaultSender());
    if (!required) value = value.optional();
    shape[name] = value;
  }
  return shape;
}
export function resultSchema(operation: Operation): z.ZodType {
  return wireZod(resolve(operation.response).properties!['result']!);
}
