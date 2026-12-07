import { GetDisplayName } from '@idl/generators/tasks-shared';
import { ENVI_FILE_EXTENSION_LOOKUP } from '@idl/mcp/envi-to-mcp';
import { IDLTypeHelper } from '@idl/parsing/type-parser';
import {
  GLOBAL_TOKEN_SOURCE_LOOKUP,
  GLOBAL_TOKEN_TYPES,
  type GlobalFunctionToken,
  type GlobalStructureToken,
  IDL_TYPE_LOOKUP,
  type IDLDataTypeBaseMetadata,
  type IGlobalIndexedToken,
  type IPropertyLookup,
} from '@idl/types/idl-data-types';
import type {
  ENVITaskLegacy,
  ENVITaskLegacyParameter,
  ENVITaskLegacyVersion,
  ENVITaskLegacyVersion532,
  IGlobalsToTrack,
} from '@idl/types/tasks';

import { TaskTypeToIDLType } from './task-type-to-idl-type';

/**
 * Converts a legacy ENVI Task to global tokens for auto-complete
 */
export function LegacyENVITaskToGlobal(
  task: ENVITaskLegacy<ENVITaskLegacyVersion>,
): IGlobalsToTrack {
  /** Get the name of our task */
  const name = `ENVI${task.name}Task`;

  /** Lower-case name */
  const useName = name.toLowerCase();

  /** Structure */
  const struct: IGlobalIndexedToken<GlobalStructureToken> = {
    type: GLOBAL_TOKEN_TYPES.STRUCTURE,
    name: useName,
    pos: [0, 0, 0],
    meta: {
      display: name,
      source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
      docs: task.description || '',
      readableName: task.displayName || GetDisplayName(task.name),
      private: false,
      inherits: ['envitask'], // lower-case
      docsLookup: {},
      props: {},
    },
  };

  // create properties
  const props: IPropertyLookup = {};
  for (let i = 0; i < task.parameters.length; i++) {
    const param = task.parameters[i];
    const propName = param.name.toLowerCase();
    const dir = (param.direction || 'input').toLowerCase();

    /** Create type metadata for URI specials */
    const meta: IDLDataTypeBaseMetadata = {};

    // set min
    if (
      (param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>)?.min !==
      undefined
    ) {
      meta.min = (
        param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>
      )?.min;
    }

    // set max
    if (
      (param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>)?.max !==
      undefined
    ) {
      meta.max = (
        param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>
      )?.max;
    }

    // set default
    if (
      (param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>)
        ?.defaultValue !== undefined
    ) {
      meta.default = (
        param as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>
      )?.defaultValue;
    }

    // check for URI parameters and make sure they have defaults
    if (param.dataType.toLowerCase() === 'enviuri') {
      meta.default = '!';
    }

    // save our property
    props[propName] = {
      source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
      code: true,
      pos: [0, 0, 0],
      direction: dir === 'input' ? 'in' : 'out',
      private: param.hidden ? true : false,
      display: param.name.toLowerCase(),
      docs: param.description || '',
      type: TaskTypeToIDLType(param.dataType, meta, param.choiceList),
      req: param.parameterType === 'required',
    };

    /**
     * For old ENVI Tasks, we have to manually add in URI parameters and pair them
     */
    const propType = props[propName].type;

    // check if our type is an array
    const isArray = IDLTypeHelper.isType(propType, IDL_TYPE_LOOKUP.ARRAY);

    /**
     * Check file extensions that we know about to determine if we can
     */
    const autoExtension =
      ENVI_FILE_EXTENSION_LOOKUP[
        (isArray
          ? IDLTypeHelper.getAllTypeArgs(propType)
          : propType)[0].name.toLowerCase()
      ];

    // build name of the URI parameter
    const uriName = `${propName}_uri`;
    if (
      dir !== 'input' &&
      autoExtension !== undefined &&
      !(uriName in props) &&
      !task.parameters.some((p) => p.name.toLowerCase() === uriName)
    ) {
      // make metadata for the new param
      const pairedMeta: IDLDataTypeBaseMetadata = {
        default: '!',
        autoExtension,
        pairedParm: param.name.toLowerCase(),
      };

      props[uriName] = {
        source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
        code: true,
        pos: [0, 0, 0],
        direction: 'in',
        private: param.hidden ? true : false,
        display: uriName,
        docs: `Specify fully-qualified path for "${param.name.toLowerCase()}".`,
        type: TaskTypeToIDLType(
          isArray ? 'ENVIURIArray' : 'ENVIURI',
          pairedMeta,
        ),
        req: false,
      };
    }
  }

  // save properties
  struct.meta.props = props;

  /** Function */
  const func: IGlobalIndexedToken<GlobalFunctionToken> = {
    type: GLOBAL_TOKEN_TYPES.FUNCTION,
    name: useName,
    pos: [0, 0, 0],
    meta: {
      display: name,
      source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
      docs: task.description || '',
      private: false,
      returns: IDLTypeHelper.parseIDLType(useName),
      args: {},
      kws: {},
      docsLookup: {},
      struct: [],
    },
  };

  return {
    function: func,
    structure: struct,
  };
}
