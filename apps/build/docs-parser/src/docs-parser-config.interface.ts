import type { IGlobalFromIDL } from '@idl/parsing/routines';
import {
  GLOBAL_DOCS_MODULES,
  GLOBAL_TOKEN_TYPES,
  type GlobalDocsSource,
} from '@idl/types/idl-data-types';
import { z } from 'zod';

import type { IDocsContext } from './helpers/docs-context.interface';

const MODULE_SCHEMA = z.enum(GLOBAL_DOCS_MODULES.map((item) => item.module));

/**
 * Catalog selections shared by the TypeScript parser and manual IDL exporter.
 */
export const DOCS_PARSER_CONFIG_SCHEMA = z.strictObject({
  installations: z.record(
    z.string().min(1),
    z.strictObject({ idlDir: z.string().min(1) }),
  ),
  modules: z.partialRecord(
    MODULE_SCHEMA,
    z.strictObject({
      installation: z.string().min(1),
      catalog: z.string().min(1),
      subsystem: z.string().regex(/^[a-zA-Z0-9_-]+$/),
    }),
  ),
});

/**
 * Catalog configuration loaded from the workspace root.
 */
export type DocsParserConfig = z.infer<typeof DOCS_PARSER_CONFIG_SCHEMA>;

const ROUTINE_SCHEMA = z
  .object({
    name: z.string().nullable(),
    type: z.enum(Object.values(GLOBAL_TOKEN_TYPES)),
    source: z.enum(
      GLOBAL_DOCS_MODULES.flatMap<GlobalDocsSource>((item) => item.sources),
    ),
    link: z.string(),
    properties: z.string().optional(),
  })
  .transform((routine) => ({
    ...routine,
    name: routine.name ?? '!NULL',
  })) satisfies z.ZodType<IGlobalFromIDL>;

/**
 * Provenance-bearing output of manual catalog extraction.
 */
export const ROUTINE_SNAPSHOT_SCHEMA = z.strictObject({
  version: z.literal(1),
  module: MODULE_SCHEMA,
  installation: z.string(),
  idlDir: z.string(),
  catalog: z.string(),
  subsystem: z.string(),
  routines: z.array(ROUTINE_SCHEMA),
});

/**
 * One selected module's routines and installation context.
 */
export interface IDocsParserInput {
  /** Catalog path relative to the installation */
  catalog: string;
  /** Installation paths used throughout HTML parsing */
  context: IDocsContext;
  /** Configured installation alias */
  installation: string;
  /** Documentation module */
  module: z.infer<typeof MODULE_SCHEMA>;
  /** Routines extracted from the selected catalog */
  routines: IGlobalFromIDL[];
  /** Help subsystem owned by this module */
  subsystem: string;
}
