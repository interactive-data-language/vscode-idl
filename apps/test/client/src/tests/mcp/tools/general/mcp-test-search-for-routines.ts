import { ENVI_TOOL_ROUTINE_TYPE } from '@idl/mcp/language-server-tools';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../runner.interface';
import { CallMCPTool } from '../../helpers/call-mcp-tool';
import { GetTextContent } from '../../helpers/get-text-content';

/**
 * Make sure that we can search for routines using the "all" type
 */
export const RunMCPTestSearchForRoutineAll: RunnerFunction = async (init) => {
  // Call a tool
  const routineSearch = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [
      {
        routineName: 'plot',
        type: 'All',
      },
    ],
  });

  // make sure the tool runs
  expect(routineSearch.isError).toBeFalsy();

  // verify we get one block of content back
  expect(routineSearch.content.length).toEqual(1);

  // init variable
  let routineMatches!: { [key: string]: string[] }[];

  // attempt to parse
  try {
    routineMatches = JSON.parse(GetTextContent(routineSearch.content));
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(routineMatches).toBeTruthy();

  // verify one set of matches returned
  expect(routineMatches.length).toEqual(1);

  // make sure the number of keys for the first entry is 6 (all fields)
  // this test will need to be updated if the MCP server chagnes
  expect(Object.keys(routineMatches[0]).length).toEqual(6);
};

/**
 * Makes sure we can search for a single type of routine
 */
export const RunMCPTestSearchForRoutineSingle: RunnerFunction = async (
  init,
) => {
  // Call a tool
  const routineSearch = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [
      {
        routineName: 'plot',
        type: 'Function',
      },
    ],
  });

  // make sure the tool runs
  expect(routineSearch.isError).toBeFalsy();

  // verify we get one block of content back
  expect(routineSearch.content.length).toEqual(1);

  // init variable
  let routineMatches!: { [key: string]: string[] }[];

  // attempt to parse
  try {
    routineMatches = JSON.parse(GetTextContent(routineSearch.content));
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(routineMatches).toBeTruthy();

  // verify one set of matches returned
  expect(routineMatches.length).toEqual(1);

  // verify one match for first search
  expect(Object.keys(routineMatches[0]).length).toEqual(1);
};

/**
 * Makes sure we can search for a single type of routine
 */
export const RunMCPTestSearchForRoutineMultiple: RunnerFunction = async (
  init,
) => {
  // Call a tool
  const routineSearch = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [
      {
        routineName: 'plot',
        type: 'Function',
      },
      {
        routineName: 'csv',
        type: 'All',
      },
    ],
  });

  // make sure the tool runs
  expect(routineSearch.isError).toBeFalsy();

  // verify we get one block of content back
  expect(routineSearch.content.length).toEqual(1);

  // init variable
  let routineMatches!: { [key: string]: string[] }[];

  // attempt to parse
  try {
    routineMatches = JSON.parse(GetTextContent(routineSearch.content));
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(routineMatches).toBeTruthy();

  // verify one set of matches returned
  expect(routineMatches.length).toEqual(2);

  // verify one match for first search
  expect(Object.keys(routineMatches[0]).length).toEqual(1);

  // make sure the number of keys for the first entry is 6 (all fields)
  // this test will need to be updated if the MCP server chagnes
  expect(Object.keys(routineMatches[1]).length).toEqual(6);
};

/**
 * Makes sure the limit parameter caps the number of matches
 */
export const RunMCPTestSearchForRoutineLimit: RunnerFunction = async (init) => {
  /** Search with a small limit */
  const limited = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [{ routineName: 'plot', type: 'Function' }],
    limit: 3,
  });

  expect(limited.isError).toBeFalsy();

  const limitedMatches: { [key: string]: string[] }[] = JSON.parse(
    GetTextContent(limited.content),
  );

  // the limit applies to fuzzy matches, an exact match is added in addition
  expect(limitedMatches[0]['Function'].length).toBeLessThanOrEqual(4);
  expect(limitedMatches[0]['Function'].length).toBeGreaterThan(0);

  /** Search with a larger limit */
  const larger = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [{ routineName: 'plot', type: 'Function' }],
    limit: 100,
  });

  expect(larger.isError).toBeFalsy();

  const largerMatches: { [key: string]: string[] }[] = JSON.parse(
    GetTextContent(larger.content),
  );

  // more results come back when the limit is raised
  expect(largerMatches[0]['Function'].length).toBeGreaterThan(
    limitedMatches[0]['Function'].length,
  );
};

/**
 * Makes sure we can search for ENVI Tools by name and get tool names back
 */
export const RunMCPTestSearchForRoutineENVITool: RunnerFunction = async (
  init,
) => {
  // Call a tool
  const search = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE, {
    routines: [
      { routineName: 'ISODataClassification', type: ENVI_TOOL_ROUTINE_TYPE },
    ],
  });

  // make sure the tool runs
  expect(search.isError).toBeFalsy();

  const matches: { [key: string]: string[] }[] = JSON.parse(
    GetTextContent(search.content),
  );

  // verify only ENVI Tools are returned
  expect(matches.length).toEqual(1);
  expect(Object.keys(matches[0])).toEqual([ENVI_TOOL_ROUTINE_TYPE]);

  /** Lower case names for comparison */
  const names = matches[0][ENVI_TOOL_ROUTINE_TYPE].map((item) =>
    item.toLowerCase(),
  );

  // tool name returned without the "ENVI" prefix and "Task" suffix
  expect(names).toContain('isodataclassification');
  expect(names.every((item) => !/^envi|task$/.test(item))).toBeTruthy();
};

/**
 * Makes sure we can get docs, including IDL examples, for an ENVI Tool by
 * its plain name using the "ENVITool" routine type
 */
export const RunMCPTestGetRoutineDocsENVITool: RunnerFunction = async (
  init,
) => {
  // Call a tool
  const routineDocs = await CallMCPTool(MCP_TOOL_LOOKUP.GET_ROUTINE_DOCS, {
    routines: [
      {
        routineName: 'ISODataClassification',
        type: ENVI_TOOL_ROUTINE_TYPE,
      },
    ],
  });

  // make sure the tool runs
  expect(routineDocs.isError).toBeFalsy();

  // verify we get one block of content back
  expect(routineDocs.content.length).toEqual(1);

  // init variable
  let docs!: { [key: string]: any }[];

  // attempt to parse
  try {
    docs = JSON.parse(GetTextContent(routineDocs.content));
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(docs).toBeTruthy();

  // verify one match returned and that it is the task function
  expect(docs.length).toEqual(1);
  expect(typeof docs[0]).toEqual('object');
  expect(docs[0].name).toEqual('enviisodataclassificationtask');

  // verify docs include the IDL example that we strip from tool parameters
  expect(docs[0].docs).toMatch(/#+\s*example/i);
};
