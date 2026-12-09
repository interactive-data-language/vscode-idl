import { IDLTypeHelper } from '@idl/parsing/type-parser';
import {
  CUSTOM_TYPE_DISPLAY_NAMES,
  type GlobalFunctionToken,
  type GlobalStructureToken,
  type IGlobalIndexedToken,
} from '@idl/types/idl-data-types';

import { SaveGlobalDisplayNames } from './save-global-display-names';

describe('registering global display names', () => {
  it('does not rewrite user routine type metadata when registering a class', () => {
    const routine: IGlobalIndexedToken<GlobalFunctionToken> = {
      name: 'displaytestfactory',
      type: 'f',
      pos: [0, 0, 0],
      meta: {
        display: 'DisplayTestFactory',
        docs: '',
        source: 'user',
        args: {},
        kws: {},
        returns: IDLTypeHelper.parseIDLType('Array<displaytestclass>'),
        docsLookup: {},
        struct: [],
      },
    };
    const structure: IGlobalIndexedToken<GlobalStructureToken> = {
      name: 'displaytestclass',
      type: 's',
      pos: [0, 0, 0],
      meta: {
        display: 'DisplayTestClass',
        docs: '',
        source: 'user',
        inherits: [],
        props: {},
      },
    };
    const original = JSON.stringify(routine);
    const returns = routine.meta.returns;

    try {
      SaveGlobalDisplayNames([routine, structure]);

      expect(JSON.stringify(routine)).toBe(original);
      expect(routine.meta.returns).toBe(returns);
    } finally {
      delete CUSTOM_TYPE_DISPLAY_NAMES.displaytestclass;
      delete IDL_DISPLAY_NAMES.s.displaytestclass;
      delete IDL_DISPLAY_NAMES.f.displaytestfactory;
    }
  });
});
import { IDL_DISPLAY_NAMES } from '@idl/parsing/routines';
