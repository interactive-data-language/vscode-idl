import type { MCPTaskRegistry } from '@idl/mcp/tasks';
import type { ENVIModelerNode } from '@idl/types/envi/modeler';

import { FIXED_DISPLAY_NAMES } from '../create-envi-modeler-workflow.interface';

/**
 * Convert object keys to lowercase
 */
function LowercaseKeys(obj: { [key: string]: any }): Record<string, unknown> {
  const result: { [key: string]: any } = {};
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    result[keys[i].toLowerCase()] = obj[keys[i]];
  }
  return result;
}

/** Convert a single ENVIModelerNode to its JSON representation */
export function BuildNodeJSON(
  node: ENVIModelerNode,
  modelName: string,
  location: [number, number],
  registry: MCPTaskRegistry,
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    display_name:
      FIXED_DISPLAY_NAMES[node.type] ??
      node.displayName ??
      node.taskName ??
      node.type,
    location,
    name: modelName,
    type: node.type,
  };

  switch (node.type) {
    case 'aggregator':
      base['revision'] = node.revision ?? '1.0.0';
      base['extract'] = node.extract ?? 1;
      break;

    case 'arrayextractor': {
      const extTask: Record<string, unknown> = {
        name: node.taskName ?? 'ExtractElementFromArray',
      };
      if (node.staticInput && Object.keys(node.staticInput).length > 0) {
        extTask['static_input'] = LowercaseKeys(node.staticInput);
      } else if (node.indices) {
        extTask['static_input'] = { indices: node.indices };
      }
      if (node.revision) {
        extTask['revision'] = node.revision;
      }
      base['envitask'] = extTask;
      if (node.indices) {
        base['indices'] = node.indices;
      }
      break;
    }

    case 'arrayvalues':
      base['value'] = node.value ?? [];
      base['data_type'] = node.dataType ?? 'String';
      break;

    case 'datamanager':
      base['revision'] = node.revision ?? '1.0.0';
      break;

    case 'inputparameters': {
      const params = (node.parameters ?? []).map((p) => {
        const entry: Record<string, string> = { name: p.parameterName };
        if (p.displayName) entry['display_name'] = p.displayName;
        if (p.description) entry['description'] = p.description;
        entry['name'] = p.parameterName.toLowerCase();
        entry['type'] = p.type;
        return entry;
      });
      base['parameters'] = params;
      break;
    }

    case 'iterator':
      base['revision'] = node.revision ?? '1.0.0';
      break;

    case 'outputparameters':
      // no extra fields needed
      break;

    case 'propertyextractor':
      base['revision'] = node.revision ?? '1.0.0';
      break;

    case 'task': {
      const envitask: Record<string, unknown> = {
        name: node.taskName,
      };
      if (node.staticInput && Object.keys(node.staticInput).length > 0) {
        envitask['static_input'] = LowercaseKeys(node.staticInput);
      }
      if (node.revision) {
        envitask['revision'] = node.revision;
      }
      base['envitask'] = envitask;

      // get task information
      const info = registry.getTaskDetail(node.taskName as string);

      // verify we have the task
      if (info) {
        // set display name of task
        if (info.structure.meta.readableName) {
          base['display_name'] = info.structure.meta.readableName;
        }
      }

      break;
    }

    case 'view':
      base['revision'] = node.revision ?? '1.0.0';
      break;

    default:
      break;
  }

  return base;
}
