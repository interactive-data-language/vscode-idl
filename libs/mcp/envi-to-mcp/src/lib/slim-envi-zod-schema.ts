import type { z } from 'zod';

import { SLIM_KEYS } from './slim-envi-keys.interface';

/**
 * Omits auxiliary URLs from a dataset's Zod schema in slim mode.
 */
export function SlimENVIZodSchema<
  Shape extends { auxiliary_url: z.ZodType } & z.ZodRawShape,
>(schema: z.ZodObject<Shape>, slim: boolean) {
  const mask = { [SLIM_KEYS[0]]: true } as { auxiliary_url: true } & Record<
    Exclude<'auxiliary_url', keyof Shape>,
    never
  >;
  return slim ? schema.omit(mask) : schema;
}
