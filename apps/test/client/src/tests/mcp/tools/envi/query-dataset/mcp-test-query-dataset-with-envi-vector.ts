import { ENVITestDatasets } from '@idl/envi/test-datasets';
import {
  MCP_TOOL_LOOKUP,
  type MCPTool_QueryDatasetWithENVI,
  type MCPToolResponse,
} from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { GetTextContent } from '../../../helpers/get-text-content';
import { LogWhenExpectSuccess } from '../../../helpers/test-loggers';

/**
 * Makes sure we can query a dataset
 */
export const RunMCPTestQueryDatasetWithENVI_Vector: RunnerFunction = async (
  init,
) => {
  // Call a tool
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.QUERY_DATASET_WITH_ENVI, {
    vector: ENVITestDatasets.vector(),
  });

  // log if failure
  LogWhenExpectSuccess(result);

  // make sure the tool runs
  expect(result.isError).toBeFalsy();

  // make sure the tool runs
  expect((result.content as any[])?.length).toEqual(1);

  // init variable
  let results!: MCPToolResponse<MCPTool_QueryDatasetWithENVI>;

  // attempt to parse
  try {
    results = JSON.parse(GetTextContent(result.content));
  } catch (err) {
    // do nothing
  }

  // make sure we got an answer
  expect(results).toBeTruthy();

  // type check to make compiler happy
  if (!results.success) {
    return;
  }

  expect(JSON.stringify(results.result)).not.toContain('"auxiliary_url":');

  // remove dehydrated dataset
  for (let i = 0; i < results.result.length; i++) {
    delete results.result[i]['dataset'];
  }

  // compare
  expect(results.result).toEqual([
    {
      record_type: 'Polyline',
      nrecords: 4102,
      data_range: [
        -179.99999999999991, -85.22193775799991, 180, 83.63410065300008,
      ],
      coord_sys_str:
        'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]',
    },
  ]);
};
