import { IDL_DISPLAY_NAMES } from '@idl/parsing/routines';
import { IDLTypeHelper } from '@idl/parsing/type-parser';
import {
  CUSTOM_TYPE_DISPLAY_NAMES,
  GLOBAL_TOKEN_TYPES,
  type GlobalTokens,
} from '@idl/types/idl-data-types';

/**
 * Adds any global tokens to our user display name lookup for global tokens
 *
 * This is added here as a safety check in case we aren't running
 * using the index class which populates this automatically.
 *
 * Every time this is called, it updates the name. This means if there are problems
 * and duplicate global routines, the last one found will win.
 *
 * Refreshes embedded type metadata after all class names have been registered.
 */
export function SaveGlobalDisplayNames(global: GlobalTokens): void {
  // process all global routines
  for (let i = 0; i < global.length; i++) {
    IDL_DISPLAY_NAMES[global[i].type][global[i].name] = global[i].meta.display;

    // save structure display names
    if (global[i].type === GLOBAL_TOKEN_TYPES.STRUCTURE) {
      CUSTOM_TYPE_DISPLAY_NAMES[global[i].name.trim()] = global[i].meta.display;
    }
  }

  for (const token of global) {
    const meta = token.meta;
    if ('returns' in meta) {
      meta.returns = IDLTypeHelper.postProcessIDLDataType(meta.returns);
    }
    if ('type' in meta) {
      meta.type = IDLTypeHelper.postProcessIDLDataType(meta.type);
    }

    const parameters =
      'args' in meta
        ? [...Object.values(meta.args), ...Object.values(meta.kws)]
        : 'props' in meta
          ? Object.values(meta.props)
          : [];
    for (const parameter of parameters) {
      parameter.type = IDLTypeHelper.postProcessIDLDataType(parameter.type);
    }
  }
}
