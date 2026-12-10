import { NO_MATCHES } from '@idl/mcp/language-server-tools';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../runner.interface';
import { CallMCPTool } from '../../helpers/call-mcp-tool';
import { MCP_CLIENT } from '../../helpers/create-mcp-client';
import { GetTextContent } from '../../helpers/get-text-content';

/**
 * Get docs for a specific routine
 */
export const RunMCPTestGetRoutineDocs: RunnerFunction = async (init) => {
  // Call a tool
  const routineDocs = await CallMCPTool(MCP_TOOL_LOOKUP.GET_ROUTINE_DOCS, {
    routines: [
      {
        routineName: 'httprequest',
        type: 'StructureOrClassDefinition',
      },
      {
        routineName: 'mcfoobers',
        type: 'StructureOrClassDefinition',
      },
    ],
  });

  // make sure the tool runs
  expect(routineDocs.isError).toBeFalsy();

  // verify we get one block of content back
  expect(routineDocs.content.length).toEqual(1);

  // init variable
  let docs!: ({ [key: string]: any } | string)[];

  // attempt to parse
  try {
    docs = JSON.parse(GetTextContent(routineDocs.content));
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(docs).toBeTruthy();

  // verify one set of matches returned
  expect(docs.length).toEqual(2);

  // make sure we have an object first
  expect(typeof docs[0]).toEqual('object');

  // verify there are docs our structure definition (checks docs parsing and reporting properties)
  expect(typeof (docs[0] as any)?.docs).toEqual('string');

  // verify second result
  expect(typeof docs[1]).toEqual('string');
  expect(docs[1]).toEqual(NO_MATCHES);

  const legacyResult = await MCP_CLIENT.callTool({
    name: MCP_TOOL_LOOKUP.GET_ROUTINE_DOCS,
    arguments: {
      routines: [{ name: 'httprequest', type: 'StructureOrClassDefinition' }],
    },
  });
  expect(legacyResult.isError).toBeTruthy();
};
