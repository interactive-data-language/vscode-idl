import { IDL_DISPLAY_NAMES } from '@idl/parsing/routines';
import { IDLTypeHelper } from '@idl/parsing/type-parser';
import {
  CUSTOM_TYPE_DISPLAY_NAMES,
  type GlobalFunctionToken,
  type GlobalStructureToken,
  type GlobalSystemVariableToken,
  type IGlobalIndexedToken,
  type IParameterOrPropertyDetails,
} from '@idl/types/idl-data-types';

import { SaveGlobalDisplayNames } from './save-global-display-names';

function ClearDisplayNames(): void {
  for (const lookup of [
    CUSTOM_TYPE_DISPLAY_NAMES,
    ...Object.values(IDL_DISPLAY_NAMES),
  ]) {
    for (const name of Object.keys(lookup)) {
      delete lookup[name];
    }
  }
}

function MakeClass(display: string): IGlobalIndexedToken<GlobalStructureToken> {
  return {
    name: display.toLowerCase(),
    type: 's',
    pos: [0, 0, 0],
    meta: { display, docs: '', source: 'envi', inherits: [], props: {} },
  };
}

function MakeParameter(type: string): IParameterOrPropertyDetails {
  return {
    display: 'parameter',
    docs: '',
    source: 'envi',
    code: true,
    direction: 'in',
    pos: [0, 0, 0],
    type: IDLTypeHelper.parseIDLType(type),
  };
}

describe('registering global type display names', () => {
  beforeEach(ClearDisplayNames);
  afterEach(ClearDisplayNames);

  it('refreshes routine types after registering classes later in the token array', () => {
    const routine: IGlobalIndexedToken<GlobalFunctionToken> = {
      name: 'example',
      type: 'f',
      pos: [0, 0, 0],
      meta: {
        display: 'Example',
        docs: '',
        source: 'envi',
        args: { input: MakeParameter('envirastermetadata') },
        kws: { ui: MakeParameter('enviui') },
        returns: IDLTypeHelper.parseIDLType('Array<enviui>'),
        docsLookup: {},
        struct: [],
      },
    };

    SaveGlobalDisplayNames([
      routine,
      MakeClass('ENVIRasterMetadata'),
      MakeClass('ENVIUI'),
    ]);

    expect(routine.meta.args.input.type[0].display).toBe('ENVIRasterMetadata');
    expect(routine.meta.kws.ui.type[0].serialized).toBe('ENVIUI');
    expect(routine.meta.returns[0].serialized).toBe('Array<ENVIUI>');
  });

  it('refreshes nested system-variable types without losing literals', () => {
    const token: IGlobalIndexedToken<GlobalSystemVariableToken> = {
      name: '!example',
      type: 'sv',
      pos: [0, 0, 0],
      meta: {
        display: '!Example',
        docs: '',
        source: 'idl',
        type: IDLTypeHelper.parseIDLType(
          "Array<envirastermetadata> | 'literal'",
        ),
      },
    };

    SaveGlobalDisplayNames([token, MakeClass('ENVIRasterMetadata')]);

    expect(IDLTypeHelper.serializeIDLType(token.meta.type)).toBe(
      "Array<ENVIRasterMetadata> | 'literal'",
    );
  });
});
