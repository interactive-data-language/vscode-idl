import { STYLE_FLAG_LOOKUP } from '@idl/assembling/config';
import { AdjustCase } from '@idl/assembling/shared';
import { ASSEMBLER_DEFAULT_STYLING } from '@idl/assembling/tree-handlers';
import { TOKEN_NAMES } from '@idl/tokenizer';

ASSEMBLER_DEFAULT_STYLING.onBasicToken(
  TOKEN_NAMES.STRING_TEMPLATE_ESCAPE,
  (token, parsed, current, meta) => {
    const compare = token.match[0].toLowerCase();

    // hex and unicode, so lets format like all the other hexes
    if (compare.startsWith('\\x') || compare.startsWith('\\u')) {
      // the prefix must be lower case, its a syntax error if it isnt
      const prefix = compare.substring(0, 2);
      switch (meta.style.hex) {
        case STYLE_FLAG_LOOKUP.NONE:
          token.match[0] = `${prefix}${token.match[0].substring(2)}`;
          break;
        default:
          token.match[0] = `${prefix}${AdjustCase(
            compare.substring(2),
            meta.style.hex,
          )}`;
          break;
      }
    }
  },
);
