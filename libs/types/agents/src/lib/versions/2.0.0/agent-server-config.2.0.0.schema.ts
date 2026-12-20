import { z } from 'zod';

/**
 * Static HTTP headers sent with every request to the LLM
 */
const HeadersSchema_2_0_0 = z.record(z.string(), z.string()).default({});

/**
 * GitHub Copilot
 */
const CopilotModelSchema_2_0_0 = z.object({
  config: z.object({
    gitHubToken: z.string().optional().default(''),
    headers: HeadersSchema_2_0_0,
  }),
  model: z.literal('copilot'),
});

/**
 * OpenAI
 */
const OpenAIModelSchema_2_0_0 = z.object({
  config: z.object({
    apiKey: z.string().optional().default(''),
    defaultModel: z.string().default('gpt-5.4'),
    headers: HeadersSchema_2_0_0,
    utilityModel: z.string().default('gpt-5.4-mini'),
  }),
  model: z.literal('openai'),
});

/**
 * Ollama
 */
const OllamaModelSchema_2_0_0 = z.object({
  config: z.object({
    defaultModel: z.string(),
    headers: HeadersSchema_2_0_0,
    maxOutputTokens: z.number(),
    maxPromptTokens: z.number(),
    url: z.string(),
    utilityModel: z.string(),
  }),
  model: z.literal('ollama'),
});

/**
 * Accessing an analytics repository
 */
const AnalyticsRepository_2_0_0 = z.object({
  headers: HeadersSchema_2_0_0,
  url: z.string(),
  username: z.string().optional(),
  password: z.string().optional(),
});

/**
 * Version 2.0.0 merges ENVI Tool Workflows into skills, so there are no more
 * workflow filters. The skill filters apply to all skills, including ENVI ones.
 */
export const AgentServerConfigSchema_2_0_0 = z.object({
  /** Analytics repositories and local locations to search for packages */
  packages: z
    .object({
      /** Folders that we find packages in */
      paths: z.array(z.string()).default([]),
      /** Analytics repositories that we connect to */
      repositories: z.array(AnalyticsRepository_2_0_0).default([]),
    })
    .optional()
    .default({ paths: [], repositories: [] }),
  agent: z.object({
    defaultInstructions: z.string().optional(),
    llm: z.discriminatedUnion('model', [
      CopilotModelSchema_2_0_0,
      OpenAIModelSchema_2_0_0,
      OllamaModelSchema_2_0_0,
    ]),
    reasoning: z.object({
      effort: z
        .enum(['high', 'low', 'max', 'medium', 'xhigh'])
        .default('medium'),
      summary: z.enum(['concise', 'detailed', 'none']).default('detailed'),
    }),
    mcp: z.object({
      enviToolBlacklist: z.array(z.string()).default([]),
      enviToolWhitelist: z.array(z.string()).default([]),
      instructionsBlacklist: z.array(z.string()).default([]),
      instructionsWhitelist: z.array(z.string()).default([]),
      mcpToolBlackList: z.array(z.string()).default([]),
      mcpToolWhitelist: z.array(z.string()).default([]),
      skillBlacklist: z.array(z.string()).default([]),
      skillWhitelist: z.array(z.string()).default([]),
    }),
  }),
  idl: z
    .object({
      /** Folder containing the IDL executable, leave empty to find IDL automatically */
      directory: z.string(),
    })
    .optional()
    .default({ directory: '' }),
  server: z.object({
    host: z.string().default('localhost'),
    language: z.literal('en').default('en'),
    port: z.number().default(3000),
  }),
  version: z.literal('2.0.0').default('2.0.0'),
});

export type IAgentServerConfig_2_0_0 = z.infer<
  typeof AgentServerConfigSchema_2_0_0
>;

export const DEFAULT_AGENT_SERVER_CONFIG_2_0_0: IAgentServerConfig_2_0_0 =
  AgentServerConfigSchema_2_0_0.parse({
    agent: {
      llm: { config: {}, model: 'openai' },
      mcp: {},
      reasoning: {},
    },
    server: { port: 3000 },
  });
