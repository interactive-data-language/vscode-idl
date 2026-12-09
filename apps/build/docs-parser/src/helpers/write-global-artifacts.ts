import {
  GLOBAL_DOCS_MODULES,
  type GlobalTokens,
  type IGlobalDocsArtifact,
  type IGlobalDocsManifest,
} from '@idl/types/idl-data-types';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

import type { IDocsParserInput } from '../docs-parser-config.interface';

/**
 * Partitions finalized tokens without modifying them or their relative order.
 */
export function PartitionGlobalTokens(
  global: GlobalTokens,
): IGlobalDocsArtifact[] {
  const artifacts: IGlobalDocsArtifact[] = GLOBAL_DOCS_MODULES.map(
    (definition) => ({
      ...definition,
      file: `global-${definition.module}.json`,
      tokens: [],
    }),
  );

  for (const token of global) {
    const owners = artifacts.filter((artifact) =>
      artifact.sources.some((source) => source === token.meta.source),
    );

    if (owners.length !== 1) {
      throw new Error(
        `Expected exactly one documentation module for token "${token.name}" with source "${token.meta.source}", found ${owners.length}`,
      );
    }

    owners[0].tokens.push(token);
  }

  return artifacts;
}

/**
 * Writes finalized module globals and their runtime manifest.
 */
export function WriteGlobalArtifacts(
  global: GlobalTokens,
  outDir: string,
  inputs: IDocsParserInput[] = [],
): IGlobalDocsManifest {
  const artifacts = PartitionGlobalTokens(global);
  const manifest: IGlobalDocsManifest = {
    version: 1,
    modules: artifacts.map(({ module, sources, file, tokens }) => {
      const input = inputs.find((item) => item.module === module);
      return {
        module,
        sources,
        file,
        tokenCount: tokens.length,
        ...(input === undefined
          ? {}
          : {
              installation: input.installation,
              idlDir: input.context.idlDir,
              catalog: input.catalog,
              subsystem: input.subsystem,
            }),
      };
    }),
  };

  mkdirSync(outDir, { recursive: true });

  for (const artifact of artifacts) {
    writeFileSync(join(outDir, artifact.file), JSON.stringify(artifact.tokens));
  }

  writeFileSync(
    join(outDir, 'global-manifest.json'),
    JSON.stringify(manifest, undefined, 2),
  );

  return manifest;
}
