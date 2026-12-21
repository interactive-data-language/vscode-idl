import type { MCPServer } from '@idl/mcp/server';
import { DEFAULT_FIND_OPTIONS, type IDLIndex } from '@idl/parsing/index';
import { IDL_TRANSLATION } from '@idl/translation';
import {
  GLOBAL_TOKEN_TYPES,
  type GlobalTokenType,
} from '@idl/types/idl-data-types';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

import {
  ENVI_TOOL_ROUTINE_TYPE,
  IsRoutineAllowed,
  SPECIAL_ROUTINE_TYPES,
} from './register-mcp-tool-get-routine-docs.interface';
import {
  mappedNames,
  reverseMap,
  SEARCH_FOR_ROUTINE_DESCRIPTION,
} from './register-mcp-tool-search-for-routine.interface';

/**
 * Search known routines for matches
 */
export function RegisterMCPTool_ResourcesSearchForRoutine(
  server: MCPServer,
  index: IDLIndex,
  getWorkspacesCallback: () => string[],
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[
          MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE
        ],
      description: SEARCH_FOR_ROUTINE_DESCRIPTION,
      inputSchema: {
        routines: z
          .array(
            z.object({
              routineName: z
                .string()
                .describe(
                  'The name to search for, case insensitive. For methods use "ClassName::MethodName" or "::MethodName" or "MethodName"',
                ),
              type: z
                .enum([
                  'All',
                  'Function',
                  'FunctionMethod',
                  'Procedure',
                  'ProcedureMethod',
                  'StructureOrClassDefinition',
                  'SystemVariable',
                  ENVI_TOOL_ROUTINE_TYPE,
                ])
                .default('All')
                .describe(
                  `The type of routine to search for. "${ENVI_TOOL_ROUTINE_TYPE}" returns ENVI Tool names (not IDL routine names).`,
                ),
            }),
          )
          .describe(
            'The search queries to look for, returns an array of matches for each query.',
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(DEFAULT_FIND_OPTIONS.fuzzyLimit)
          .describe(
            'The maximum number of matches to return for each query and routine type.',
          ),
      },
    },
    async ({ policy }, { routines, limit }) => {
      /** Init results, one per query */
      const response: { [key: string]: string[] }[] = [];

      // process each query
      for (let i = 0; i < routines.length; i++) {
        /** Get search name */
        const name = routines[i].routineName;

        /** Get search routine type */
        const routineType = routines[i].type;

        /** init results */
        const queryResults: { [key: string]: string[] } = {};

        // ENVI Tools are task functions, return the tool names
        if (routineType === ENVI_TOOL_ROUTINE_TYPE) {
          const special = SPECIAL_ROUTINE_TYPES[routineType];

          // search all functions, then filter to tasks and apply our limit
          queryResults[ENVI_TOOL_ROUTINE_TYPE] = index.globalIndex
            .findMatchingGlobalToken(special.type, name, {
              fuzzy: true,
              fuzzyLimit: Number.MAX_SAFE_INTEGER,
              workspaceFilter: getWorkspacesCallback(),
            })
            .map((g) => special.toolName(g.meta.display))
            .filter((toolName) => toolName !== undefined)
            .filter(policy.enviTool)
            .slice(0, limit);

          response.push(queryResults);
          continue;
        }

        /**
         * Get the types we search for
         */
        const globalTypes: GlobalTokenType[] =
          routineType in reverseMap
            ? [reverseMap[routineType]]
            : Object.values(GLOBAL_TOKEN_TYPES);

        /** Perform a search */
        for (let j = 0; j < globalTypes.length; j++) {
          if (globalTypes[j] === GLOBAL_TOKEN_TYPES.COMMON) {
            continue;
          }

          // search and merge results
          queryResults[mappedNames[globalTypes[j]]] = index.globalIndex
            .findMatchingGlobalToken(globalTypes[j], name, {
              fuzzy: true,
              fuzzyLimit: limit,
              workspaceFilter: getWorkspacesCallback(),
            })
            .map((g) => g.meta.display)
            .filter((display) => IsRoutineAllowed(display, policy));
        }

        // save results for this query
        response.push(queryResults);
      }

      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(response),
          },
        ],
      };
    },
  );
}
