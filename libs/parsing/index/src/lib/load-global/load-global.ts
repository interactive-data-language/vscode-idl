import { PopulateReserved } from '@idl/parsing/routines';
import type {
  GlobalTokens,
  GlobalTokenSource,
} from '@idl/types/idl-data-types';

import { IDL_INDEX_OPTIONS } from '../idl-index.interface';
import { LoadGlobalModules } from './load-global-modules';
import { ReduceGlobals } from './reduce-globals';

/**
 * Global tokens for IDL
 */
export let IDL_GLOBAL_TOKENS: GlobalTokens = [];

/**
 * Function that loads global tokens as a helper method to reduce memory footprint
 * and only store what we need
 */
export function LoadGlobal(
  okToLoad?: Partial<Record<GlobalTokenSource, unknown>>,
): void {
  // if test, check if we have loaded already
  if (IDL_INDEX_OPTIONS.IS_TEST && IDL_GLOBAL_TOKENS.length > 0) {
    return;
  }

  const loaded = LoadGlobalModules(
    IDL_INDEX_OPTIONS.IS_TEST ? undefined : okToLoad,
  );

  /**
   * If we are not the main thread, then reduce all globals before filtering
   */
  if (!IDL_INDEX_OPTIONS.IS_MAIN_THREAD) {
    ReduceGlobals(loaded);
  }

  // update constant
  IDL_GLOBAL_TOKENS = loaded;

  // populate our reserved routines
  PopulateReserved(IDL_GLOBAL_TOKENS);
}
