import type { IGlobalFromIDL } from '@idl/parsing/routines';
import type { GlobalTokenSource } from '@idl/types/idl-data-types';

import type { IDocsByRoutine } from '../main.interface';

/**
 * Installation and ownership of the documentation currently being parsed.
 */
export interface IDocsContext {
  /** Root of the installation's HTML subsystems */
  helpDir: string;
  /** Root of IDL's installation */
  idlDir: string;
  /** Root of the installation's online help */
  onlineHelpDir: string;
  /** Source inherited by methods discovered in this documentation */
  source: GlobalTokenSource;
}

/**
 * A routine discovered while reading HTML, retaining its original context.
 */
export interface IContextualRoutine {
  /** Installation and source for this routine */
  context: IDocsContext;
  /** Extracted routine */
  routine: IGlobalFromIDL;
}

/**
 * Mutable parsing state scoped to one combined documentation build.
 */
export interface IDocsParserState {
  /** Parsed documentation keyed by fully qualified HTML path */
  docs: { [key: string]: IDocsByRoutine };
  /** Structures still to be synthesized */
  missingStructures: {
    [key: string]: { display: string; source: GlobalTokenSource };
  };
  /** Additional methods to process after catalog entries */
  resolvedMethods: IContextualRoutine[];
  /** Structures already emitted */
  structures: { [key: string]: boolean };
}
