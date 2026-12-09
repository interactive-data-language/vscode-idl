import { Logger } from '@idl/logger';

import { Runner } from '../runner.class';
import type { IOSDefinition } from '../runner.interface';
import { RunMCPTestValidateMCPConnection } from './mcp-test-validate-mcp-connection';
import { RunMCPTestGetENVIToolParametersRegression } from './tools/envi/regression-tests/mcp-test-get-envi-tool-parameters-regression';
import { RunMCPTestListENVIToolsRegression } from './tools/envi/regression-tests/mcp-test-list-envi-tools-regression';

/*
 * Logger to be used for tests related to debugging
 */
export const MCP_ENVI_TEST_LOGGER = new Logger(
  'mcp-envi-tests',
  false,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  () => {},
);

/**
 * Test runner for ENVI MCP tools
 */
export const MCP_ENVI_REGRESSION_TEST_RUNNER = new Runner(MCP_ENVI_TEST_LOGGER);

/**
 * OS to exclude
 */
const ENVI_TEST_EXCLUDE_OS: IOSDefinition[] = [
  {
    os: ['darwin'],
    architecture: ['arm', 'arm64'],
  },
];

/**
 * =======================================================================
 * Generic tests
 * =======================================================================
 */
MCP_ENVI_REGRESSION_TEST_RUNNER.addTest({
  fn: RunMCPTestValidateMCPConnection,
  name: 'Validate MCP connection to server',
  critical: true,
});

/**
 * =======================================================================
 * Regression tests
 * =======================================================================
 */
MCP_ENVI_REGRESSION_TEST_RUNNER.addTest({
  fn: RunMCPTestListENVIToolsRegression,
  name: 'List ENVI Tools regression test',
  excludeOS: ENVI_TEST_EXCLUDE_OS,
});

MCP_ENVI_REGRESSION_TEST_RUNNER.addTest({
  fn: RunMCPTestGetENVIToolParametersRegression,
  name: 'Get ENVI Tool Parameters regression test',
  excludeOS: ENVI_TEST_EXCLUDE_OS,
});
