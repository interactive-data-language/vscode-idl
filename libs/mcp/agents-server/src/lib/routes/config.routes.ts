import { isDeepStrictEqual } from 'node:util';

import { FindMatchingIDLInstalls } from '@idl/idl/files';
import { MCP_TASK_REGISTRY } from '@idl/mcp/language-server-tools';
import { MCPServer } from '@idl/mcp/server';
import { MCP_SKILL_REGISTRY } from '@idl/mcp/server-tools';
import { CreateAgentPolicy, type IAgentPolicy } from '@idl/mcp/shared';
import {
  AGENT_SERVER_CONFIG_SCHEMA,
  type IAgentServerConfig,
} from '@idl/types/agents';
import type {
  ListAgentInstructionsResponse,
  ListAgentSkillsResponse,
  ListENVIToolsResponse,
  ListIDLLocationsResponse,
  ListMCPToolsResponse,
} from '@idl/types/chat';
import merge from 'deepmerge';
import { Router } from 'express';
import { copy } from 'fast-copy';

import { GetRestartReasons } from '../helpers/get-restart-reasons';
import { SaveConfig } from '../helpers/load-config';
import { AGENTS_SERVER_MIN_IDL_VERSION } from '../helpers/resolve-idl-directory';
import { UpdateServerConfig } from '../helpers/update-server-config';
import { ValidateConfig } from '../helpers/validate-config';
import { MCP_INSTRUCTION_REGISTRY } from '../mcp/create-standalone-mcp-server';

/**
 * Create config routes
 *
 * The config object passed in is updated in place so other consumers
 * (e.g. `Chat`) holding the same reference see updates.
 *
 * If `configFile` is provided, updates are saved to it, otherwise the default
 * config location is used.
 */
export function CreateConfigRoutes(
  config: IAgentServerConfig,
  configFile?: string,
  onAgentChange?: (agent: IAgentServerConfig['agent']) => void,
): Router {
  /**
   * Snapshot of what the running server was started with, used to figure out
   * if changes need a restart
   */
  const runningConfig = copy(config);

  /** Create router */
  const router = Router();

  /**
   * GET /api/config
   * Returns the current server configuration.
   */
  router.get('/', (_req, res) => {
    try {
      res.json(config);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to get config',
      });
    }
  });

  /**
   * PUT /api/config
   * Deep-merges the request body into the current configuration, validates and
   * saves it, and returns the new configuration.
   *
   * Properties that can't change while running are saved, but they are
   * reported in `restartReasons` and `requiresRestart` is true.
   */
  router.put('/', (req, res) => {
    try {
      const body = req.body;
      if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        res.status(400).json({ error: 'Request body must be a JSON object' });
        return;
      }

      // arrays replace instead of concatenate, and version can't change
      const merged = merge(copy(config), body, {
        arrayMerge: (_target, source) => source,
      });
      merged.version = config.version;

      const parsed = AGENT_SERVER_CONFIG_SCHEMA.safeParse(merged);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid configuration',
          issues: parsed.error.issues,
        });
        return;
      }
      const next = parsed.data as IAgentServerConfig;

      const problems = ValidateConfig(next);
      if (problems.length > 0) {
        res.status(400).json({ error: 'Invalid configuration', problems });
        return;
      }

      try {
        SaveConfig(next, configFile);
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save config',
        });
        return;
      }

      if (!isDeepStrictEqual(config.agent, next.agent)) {
        onAgentChange?.(next.agent);
      }

      // update in place so everything holding the reference sees the change
      for (const key of Object.keys(config)) {
        delete (config as any)[key];
      }
      Object.assign(config, next);

      // apply what can change while running
      UpdateServerConfig(config);

      const restartReasons = GetRestartReasons(runningConfig, config);
      res.json({
        config,
        requiresRestart: restartReasons.length > 0,
        restartReasons,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error:
          error instanceof Error ? error.message : 'Failed to update config',
      });
    }
  });

  /**
   * Registers a GET route that returns the native result of a list method
   */
  const addListRoute = <T>(
    path: string,
    label: string,
    list: (policy: IAgentPolicy) => Promise<T> | T,
  ) => {
    router.get(path, async (_req, res) => {
      try {
        res.json(await list(CreateAgentPolicy(config.agent.mcp)));
      } catch (error) {
        console.error(error);
        res.status(500).json({
          error:
            error instanceof Error ? error.message : `Failed to list ${label}`,
        });
      }
    });
  };

  /**
   * Returns the agent instruction options
   */
  addListRoute<ListAgentInstructionsResponse>(
    '/list/agent-instructions',
    'Agent Instructions',
    async (policy) =>
      (await MCP_INSTRUCTION_REGISTRY.list()).map((item) => ({
        ...item,
        enabled: policy.instruction(item.id),
      })),
  );

  /**
   * Returns all skills with their descriptions and tags
   *
   * Includes skills that are hidden from the default list, like the ones tagged
   * "ENVI", so that a UI can filter by tag
   */
  addListRoute<ListAgentSkillsResponse>(
    '/list/agent-skills',
    'Agent Skills',
    async (policy) =>
      (
        await MCP_SKILL_REGISTRY.listDetails({
          includeHidden: true,
        })
      ).map(({ name, description, tags }) => ({
        id: name,
        name,
        description,
        tags,
        enabled: policy.skill(name),
      })),
  );

  /**
   * Returns details for the tools our MCP server has, empty until it starts
   */
  addListRoute<ListMCPToolsResponse>(
    '/list/mcp-tools',
    'MCP tools',
    (policy) => {
      if (!MCPServer.isStarted) {
        return [];
      }

      return MCPServer.instance.listTools().map((tool) => ({
        ...tool,
        enabled: policy.mcpTool(tool.id),
      }));
    },
  );

  /**
   * Returns descriptions for ENVI tools, empty until the language server has
   * created the task registry
   */
  addListRoute<ListENVIToolsResponse>(
    '/list/envi-tools',
    'ENVI tools',
    async (policy) =>
      Object.entries((await MCP_TASK_REGISTRY?.list()) ?? {}).map(
        ([name, description]) => ({
          id: name,
          name,
          description,
          enabled: policy.enviTool(name),
        }),
      ),
  );

  /**
   * Lists options for IDL installation
   */
  addListRoute<ListIDLLocationsResponse>(
    '/list/idl-locations',
    'IDL Locations',
    async () =>
      FindMatchingIDLInstalls(AGENTS_SERVER_MIN_IDL_VERSION, '>=').map(
        (location) => ({
          name: location,
          enabled: true,
        }),
      ),
  );

  return router;
}
