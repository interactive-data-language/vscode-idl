import type { GlobalTokensByTypeByName } from '@idl/parsing/index';
import { RESERVED_WORDS } from '@idl/parsing/syntax-validators';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';

/** Collect IDL identifiers and the individual words CSpell checks between underscores. */
export function GetDictionaryWords(
  globals: GlobalTokensByTypeByName,
): string[] {
  const words = new Set<string>();

  function AddName(name: string) {
    // Some keyword lookups also contain headings from the reference docs.
    const lower = name.toLowerCase().replace(/^!/, '');
    if (/^[a-z_][a-z0-9_$]*$/.test(lower) && /[a-z]/.test(lower)) {
      words.add(lower);
      for (const part of lower.split('_')) {
        if (/[a-z]/.test(part)) {
          words.add(part);
        }
      }
    }
  }

  Object.keys(RESERVED_WORDS).forEach(AddName);
  AddName('on_ioerror');

  for (const type of [
    GLOBAL_TOKEN_TYPES.PROCEDURE,
    GLOBAL_TOKEN_TYPES.FUNCTION,
    GLOBAL_TOKEN_TYPES.PROCEDURE_METHOD,
    GLOBAL_TOKEN_TYPES.FUNCTION_METHOD,
  ]) {
    for (const definitions of Object.values(globals[type])) {
      for (const { meta } of definitions) {
        if ('method' in meta) {
          AddName(meta.className);
          // Generated property accessors can include the class prefix.
          meta.method.split('::').forEach(AddName);
        } else {
          AddName(meta.display);
        }
        Object.keys(meta.kws).forEach(AddName);
      }
    }
  }

  for (const definitions of Object.values(
    globals[GLOBAL_TOKEN_TYPES.STRUCTURE],
  )) {
    for (const { meta } of definitions) {
      AddName(meta.display);
      Object.keys(meta.props).forEach(AddName);
    }
  }

  return [...words].sort();
}
