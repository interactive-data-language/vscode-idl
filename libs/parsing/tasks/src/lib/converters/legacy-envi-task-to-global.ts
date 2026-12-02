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
 * Legacy task output parameter types (lower-case, without "Array") that automatically
 * get a paired `<name>_URI` parameter, mapped to the file extension for the URI.
 *
 * Add entries here to support more types.
 */
export const LEGACY_AUTO_URI_PARAMETER_EXTENSIONS: { [key: string]: string } = {
  enviraster: '.dat',
  envivector: '.shp',
};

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

    // check if a paired parameter links to our parameter
    // no fancy search logic here because we have few task parameters, so its OK
    // searching on each one
    const areWePaired = task.parameters.find(
      (otherParam) =>
        (
          otherParam as ENVITaskLegacyParameter<ENVITaskLegacyVersion532>
        )?.name?.toLowerCase() === propName.replace('_uri', ''),
    );
    if (propName.endsWith('_uri') && areWePaired !== undefined) {
      meta.default = '!';

      /** Create type for the paired parameter */
      const pairedType = TaskTypeToIDLType(
        areWePaired.dataType,
        {},
        areWePaired.choiceList,
      );

      /** Get the type to check (need to handle arrays) */
      const checkTypeString = (
        IDLTypeHelper.isType(pairedType, IDL_TYPE_LOOKUP.ARRAY)
          ? IDLTypeHelper.getAllTypeArgs(pairedType)
          : pairedType
      )[0].name.toLowerCase();

      // check if we know what the file extension should be
      if (checkTypeString in ENVI_FILE_EXTENSION_LOOKUP) {
        meta.autoExtension = ENVI_FILE_EXTENSION_LOOKUP[checkTypeString];
      }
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

    // legacy tasks never define URI parameters, so add them for supported output types
    const propType = props[propName].type;
    const isArray = IDLTypeHelper.isType(propType, IDL_TYPE_LOOKUP.ARRAY);
    const autoExtension =
      LEGACY_AUTO_URI_PARAMETER_EXTENSIONS[
        (isArray
          ? IDLTypeHelper.getAllTypeArgs(propType)
          : propType)[0].name.toLowerCase()
      ];
    const uriName = `${propName}_uri`;
    if (
      dir !== 'input' &&
      autoExtension !== undefined &&
      !(uriName in props) &&
      !task.parameters.some((p) => p.name.toLowerCase() === uriName)
    ) {
      props[uriName] = {
        source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
        code: true,
        pos: [0, 0, 0],
        direction: 'in',
        private: param.hidden ? true : false,
        display: uriName,
        docs: `Optional URI to write the data for ${param.name} to disk`,
        type: TaskTypeToIDLType(isArray ? 'ENVIURIArray' : 'ENVIURI', {
          default: '!',
          autoExtension,
        }),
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
