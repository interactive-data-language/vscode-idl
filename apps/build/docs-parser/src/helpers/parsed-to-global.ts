import type { IGlobalFromIDL } from '@idl/parsing/routines';
import { DocsToMarkdown, MARKDOWN_TYPE_LOOKUP } from '@idl/parsing/syntax-tree';
import {
  GLOBAL_DOCS_MODULES,
  type GlobalTokens,
  type GlobalTokenSource,
  type IRoutineMetadata,
} from '@idl/types/idl-data-types';
import progressBar from 'progress';

import type { IDocsParserInput } from '../docs-parser-config.interface';
import { ADD_STRUCTURES } from '../overrides/detail/structures.interface';
import { BorrowKeywordsFrom } from './borrow-keywords-from';
import type {
  IContextualRoutine,
  IDocsParserState,
} from './docs-context.interface';
import { GlobalFromIDLToDisplayNames } from './global-to-display-names';
import {
  RoutineToGlobal,
  RoutineToGlobalAddMissingStructures,
} from './routine-to-global';
import { SetKeywordsFromProperties } from './set-keywords-from-properties';

/**
 * Converts our pre-parsed IDL routine and docs information into global tokens that can plug directly
 * into our index for use like any other routine
 */
export async function ParsedToGlobal(
  inputs: IDocsParserInput[],
): Promise<GlobalTokens> {
  const contextualRoutines: IContextualRoutine[] = inputs.flatMap((input) =>
    input.routines.map((routine) => ({
      routine,
      context: { ...input.context, source: routine.source },
    })),
  );
  const parsedRoutines: IGlobalFromIDL[] = contextualRoutines.map(
    (item) => item.routine,
  );
  const selectedSources = new Set(
    GLOBAL_DOCS_MODULES.filter((definition) =>
      inputs.some((input) => input.module === definition.module),
    ).flatMap<GlobalTokenSource>((definition) => definition.sources),
  );
  const state: IDocsParserState = {
    docs: {},
    structures: {},
    missingStructures: Object.fromEntries(
      Object.entries(ADD_STRUCTURES)
        .filter(([, structure]) => selectedSources.has(structure.source))
        .map(([name, structure]) => [name, { ...structure }]),
    ),
    resolvedMethods: [],
  };

  /**
   * Display names for our routines from IDL, to track what we have initially
   * and make sure we don't duplicate additional items we parse
   */
  const parsedDisplay = GlobalFromIDLToDisplayNames(parsedRoutines);

  /** initialize global token information */
  const global: GlobalTokens = [];

  //  create progress bar
  const bar = new progressBar('Parsing help content [:bar] :etas :title', {
    total: parsedRoutines.length,
    width: 25,
  });

  // process all of our parsed routines
  for (let i = 0; i < parsedRoutines.length; i++) {
    // get the parsed routine
    const r = parsedRoutines[i];

    /**
     * Debug code to fix problems with specific HTML files
     */
    // if (
    //   !(r.name || '').toLowerCase().startsWith('enviisodataclassificationtask')
    // ) {
    //   continue;
    // }

    // increment our progress bar
    bar.tick({
      title: `"${r.name}": "${r.type}"`,
    });

    // convert our parsed content to global entries
    await RoutineToGlobal(
      r,
      contextualRoutines[i].context,
      global,
      parsedDisplay,
      state,
    );
  }

  // add missing structures
  RoutineToGlobalAddMissingStructures(global, state);

  // finish our progress bar
  bar.complete = true;
  bar.render();

  //  create progress bar
  const bar2 = new progressBar('Resolving methods [:bar] :etas :title', {
    total: state.resolvedMethods.length,
    width: 25,
  });

  // process all of our parsed routines
  for (let i = 0; i < state.resolvedMethods.length; i++) {
    // get the parsed routine
    const { routine: r, context } = state.resolvedMethods[i];

    // increment our progress bar
    bar2.tick({
      title: `"${r.name}": "${r.type}"`,
    });

    // convert our parsed content to global entries
    await RoutineToGlobal(r, context, global, parsedDisplay, state);
  }

  // add missing structures
  RoutineToGlobalAddMissingStructures(global, state);

  // add missing keywords
  SetKeywordsFromProperties(global);

  // borrow other keywords
  BorrowKeywordsFrom(global);

  // clear docs lookup
  for (let i = 0; i < global.length; i++) {
    const token = global[i];

    // check if we have docs lookup, indicating we are a routine
    if ('docsLookup' in global[i].meta) {
      // get typed metadata
      const meta = token.meta as IRoutineMetadata;

      // get URL from our hack to store
      const url = meta.docsLookup['url'];
      delete meta.docsLookup['url'];

      // update docs
      token.meta.docs = DocsToMarkdown(MARKDOWN_TYPE_LOOKUP.ROUTINE, {
        name: meta.display,
        meta: meta,
        link: url,
      });

      // clear docs lookup
      meta.docsLookup = {};
    }
  }

  // finish our progress bar
  if (state.resolvedMethods.length > 0) {
    bar2.complete = true;
    bar2.render();
  }

  return global;
}
