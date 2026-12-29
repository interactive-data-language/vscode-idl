import { SyntaxProblemWithTranslation } from '@idl/parsing/shared';
import { IDL_SYNTAX_TREE_VALIDATOR } from '@idl/parsing/syntax-tree';
import { TOKEN_NAMES } from '@idl/tokenizer';
import { IDL_PROBLEM_CODES } from '@idl/types/problem-codes';

IDL_SYNTAX_TREE_VALIDATOR.onBasicToken(
  TOKEN_NAMES.STRING_TEMPLATE_ESCAPE,
  (token, parsed) => {
    switch (true) {
      // just a single backspace character is the start of escape, but nothing
      // else because we didnt match known tokens
      // unicode escapes must use a lower case "u"
      case token.match[0] === '\\':
      case token.match[0].startsWith('\\U'):
        token.parseProblems.push(
          IDL_PROBLEM_CODES.UNKNOWN_TEMPLATE_LITERAL_ESCAPE,
        );
        parsed.parseProblems.push(
          SyntaxProblemWithTranslation(
            IDL_PROBLEM_CODES.UNKNOWN_TEMPLATE_LITERAL_ESCAPE,
            token.pos,
            token.pos,
          ),
        );
        break;
      // invalid hex code
      case token.match[0].startsWith('\\X'):
        token.parseProblems.push(IDL_PROBLEM_CODES.TEMPLATE_LITERAL_HEX);
        parsed.parseProblems.push(
          SyntaxProblemWithTranslation(
            IDL_PROBLEM_CODES.TEMPLATE_LITERAL_HEX,
            token.pos,
            token.pos,
          ),
        );
        break;
      default:
        break;
    }
  },
);
