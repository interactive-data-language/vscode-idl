import type { z } from 'zod';

/**
 * Recursively removes `additionalProperties: false` from nested schemas
 */
function RemoveNestedAdditionalProperties(value: unknown): unknown {
  // primitives
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // arrays
  if (Array.isArray(value)) {
    return value.map((item) => RemoveNestedAdditionalProperties(item));
  }

  const copy: { [key: string]: unknown } = {};
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    const val = (value as { [key: string]: unknown })[keys[i]];
    if (keys[i] === 'additionalProperties' && val === false) {
      continue;
    }
    copy[keys[i]] = RemoveNestedAdditionalProperties(val);
  }

  return copy;
}

/**
 * Removes JSON schema keywords that cost tokens but don't help an LLM
 * build parameters for a tool:
 *
 * - `$schema` (dialect URL)
 * - `additionalProperties: false` on nested objects (kept at the top level)
 *
 * Validation uses the zod schemas, so this only affects what we show the LLM.
 *
 * Returns a copy and does not mutate the input.
 */
export function SimplifyToolJSONSchema(
  schema: z.core.JSONSchema.BaseSchema,
): z.core.JSONSchema.BaseSchema {
  const copy: { [key: string]: unknown } = {};
  const keys = Object.keys(schema);
  for (let i = 0; i < keys.length; i++) {
    const val = (schema as { [key: string]: unknown })[keys[i]];
    switch (true) {
      case keys[i] === '$schema':
        break;
      case keys[i] === 'additionalProperties':
        copy[keys[i]] = val;
        break;
      default:
        copy[keys[i]] = RemoveNestedAdditionalProperties(val);
        break;
    }
  }

  return copy as z.core.JSONSchema.BaseSchema;
}
