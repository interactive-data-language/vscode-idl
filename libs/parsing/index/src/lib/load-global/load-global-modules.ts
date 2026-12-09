import { GetExtensionPath } from '@idl/idl/files';
import {
  GLOBAL_DOCS_MODULES,
  type GlobalDocsSource,
  type GlobalTokens,
  type GlobalTokenSource,
} from '@idl/types/idl-data-types';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { z } from 'zod';

const GLOBAL_DOCS_MANIFEST_SCHEMA = z
  .object({
    version: z.literal(1),
    modules: z
      .array(
        z.object({
          module: z.enum(GLOBAL_DOCS_MODULES.map((item) => item.module)),
          sources: z.array(
            z.enum(
              GLOBAL_DOCS_MODULES.flatMap<GlobalDocsSource>(
                (item) => item.sources,
              ),
            ),
          ),
          file: z.string(),
          tokenCount: z.number().int().nonnegative(),
        }),
      )
      .length(GLOBAL_DOCS_MODULES.length),
  })
  .superRefine((manifest, ctx) => {
    const seen = new Set<string>();
    for (const module of manifest.modules) {
      const definition = GLOBAL_DOCS_MODULES.find(
        (item) => item.module === module.module,
      );
      if (
        seen.has(module.module) ||
        module.file !== `global-${module.module}.json` ||
        definition === undefined ||
        module.sources.length !== definition.sources.length ||
        !definition.sources.every((source) => module.sources.includes(source))
      ) {
        ctx.addIssue({
          code: 'custom',
          message: `Invalid documentation module inventory for "${module.module}".`,
        });
      }
      seen.add(module.module);
    }
  });

/**
 * Loads only enabled module files from the runtime inventory, then filters
 * individual sources because native IDL and IDL library tokens share a file.
 */
export function LoadGlobalModules(
  okToLoad?: Partial<Record<GlobalTokenSource, unknown>>,
): GlobalTokens {
  const manifestPath = GetExtensionPath(
    join('resources', 'idl', 'routines', 'global-manifest.json'),
  );
  const manifest = GLOBAL_DOCS_MANIFEST_SCHEMA.parse(
    JSON.parse(readFileSync(manifestPath, 'utf-8')),
  );
  const loaded: GlobalTokens = [];

  for (const module of manifest.modules) {
    if (
      okToLoad !== undefined &&
      !module.sources.some((source) => source in okToLoad)
    ) {
      continue;
    }

    const file = join(dirname(manifestPath), module.file);
    const tokens: GlobalTokens = JSON.parse(readFileSync(file, 'utf-8'));
    if (!Array.isArray(tokens) || tokens.length !== module.tokenCount) {
      throw new Error(
        `Invalid documentation token count in "${file}": expected ${module.tokenCount}.`,
      );
    }

    for (const token of tokens) {
      if (
        !token?.meta ||
        !module.sources.some((source) => source === token.meta.source)
      ) {
        throw new Error(
          `Invalid documentation token source in "${file}" for "${token?.name}".`,
        );
      }
      if (okToLoad === undefined || token.meta.source in okToLoad) {
        loaded.push(token);
      }
    }
  }

  // sort globals alphabetically, lower-case
  return loaded.sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    return aName < bName ? -1 : aName > bName ? 1 : 0;
  });
}
