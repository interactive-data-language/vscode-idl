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
  ENVITask,
  ENVITaskParameter,
  ENVITaskSchema32,
  ENVITaskSchemaVersion,
  IGlobalsToTrack,
} from '@idl/types/tasks';

import { TaskTypeToIDLType, VIRTUAL_URI_REGEX } from './task-type-to-idl-type';

/**
 * Converts an ENVI Task to global tokens for auto-complete
 */
export function ENVITaskToGlobal(
  task: ENVITask<ENVITaskSchemaVersion>,
): IGlobalsToTrack {
  // make sure we have description
  task.description = task.description || '';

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
      readableName: task.display_name || GetDisplayName(task.name),
      source: GLOBAL_TOKEN_SOURCE_LOOKUP.USER,
      docs: task.description || '',
      private: false,
      inherits: ['envitask'], // lower-case
      docsLookup: {},
      props: {},
    },
  };

  // check if we have tags
  if (Array.isArray(task.tags)) {
    struct.meta.tags = task.tags;
  }

  // create properties
  const props: IPropertyLookup = {};
  for (let i = 0; i < task.parameters.length; i++) {
    const param = task.parameters[i];
    const propName = param.name.toLowerCase();
    const dir = (param.direction || 'input').toLowerCase();

    /**
     * Don't parse dag types
     */
    if (
      param.type.toLowerCase() === 'dag' ||
      param.type.toLowerCase() === 'envimetataskdag'
    ) {
      continue;
    }

    /** Create type metadata for URI specials */
    const meta: IDLDataTypeBaseMetadata = {};

    // set folder - note that URI is automatically detected in the `TaskTypeToIDlType` function
    if ((param as ENVITaskParameter<ENVITaskSchema32>)?.is_directory) {
      meta.isFolder = true;
    }

    // set folder - note that URI is automatically detected in the `TaskTypeToIDlType` function
    if ((param as ENVITaskParameter<ENVITaskSchema32>)?.auto_extension) {
      meta.autoExtension = (
        param as ENVITaskParameter<ENVITaskSchema32>
      )?.auto_extension;
    }

    // set min
    if ((param as ENVITaskParameter<ENVITaskSchema32>)?.min !== undefined) {
      meta.min = (param as ENVITaskParameter<ENVITaskSchema32>)?.min;
    }

    // set max
    if ((param as ENVITaskParameter<ENVITaskSchema32>)?.max !== undefined) {
      meta.max = (param as ENVITaskParameter<ENVITaskSchema32>)?.max;
    }

    // set default
    if ((param as ENVITaskParameter<ENVITaskSchema32>)?.default !== undefined) {
      meta.default = (param as ENVITaskParameter<ENVITaskSchema32>)?.default;
    }

    // check if a paired parameter links to our parameter
    // no fancy search logic here because we have few task parameters, so its OK
    // searching on each one
    const areWePaired = task.parameters.find(
      (otherParam) =>
        (
          otherParam as ENVITaskParameter<ENVITaskSchema32>
        )?.uri_param?.toLowerCase() === propName,
    );
    if (areWePaired !== undefined) {
      meta.default = '!';
      meta.pairedParm = areWePaired.name.toLowerCase();

      /** Create type for the paired parameter */
      const pairedType = TaskTypeToIDLType(
        areWePaired.type,
        {},
        areWePaired.choice_list,
        areWePaired.dimensions,
      );

      /** Get the type to check (need to handle arrays) */
      const checkTypeString = (
        IDLTypeHelper.isType(pairedType, IDL_TYPE_LOOKUP.ARRAY)
          ? IDLTypeHelper.getAllTypeArgs(pairedType)
          : pairedType
      )[0].name.toLowerCase();

      // check if we know what the file extension should be
      if (
        !meta.autoExtension &&
        checkTypeString in ENVI_FILE_EXTENSION_LOOKUP
      ) {
        meta.autoExtension = ENVI_FILE_EXTENSION_LOOKUP[checkTypeString];
      }
    }

    // check for virtual
    if (VIRTUAL_URI_REGEX.test(param.type)) {
      meta.isVirtual = true;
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
      type: TaskTypeToIDLType(
        param.type,
        meta,
        param.choice_list,
        param.dimensions,
      ),
      req: param.required,
    };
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
