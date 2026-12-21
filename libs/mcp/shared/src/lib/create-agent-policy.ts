/** Checks a capability name without exposing the underlying lists. */
export type CapabilityCheck = (name: string) => boolean;

/** Access checks for one revision of an agent's settings. */
export interface IAgentPolicy {
  /** ENVI task names */
  readonly enviTool: CapabilityCheck;
  /** Selectable instruction IDs */
  readonly instruction: CapabilityCheck;
  /** MCP tool names */
  readonly mcpTool: CapabilityCheck;
  /** Skill names */
  readonly skill: CapabilityCheck;
}

/** Only the list settings are needed by standalone MCP hosts. */
export interface IAgentPolicySettings {
  enviToolBlacklist?: string[];
  enviToolWhitelist?: string[];
  instructionsBlacklist?: string[];
  instructionsWhitelist?: string[];
  mcpToolBlackList?: string[];
  mcpToolWhitelist?: string[];
  skillBlacklist?: string[];
  skillWhitelist?: string[];
}

/** Administrative inventory omits policy to include disabled entries. */
export interface IRegistryListOptions {
  /** Access policy for the calling agent */
  policy?: IAgentPolicy;
}

function Normalize(name: string): string {
  return name.trim().toLowerCase();
}

function CreateCheck(
  whitelist?: string[],
  blacklist?: string[],
): CapabilityCheck {
  const allowed = new Set(whitelist?.map(Normalize));
  const denied = new Set(blacklist?.map(Normalize));
  return (name) => {
    const key = Normalize(name);
    return !denied.has(key) && (!allowed.size || allowed.has(key));
  };
}

/**
 * Compile the settings once without retaining the caller's arrays.
 */
export function CreateAgentPolicy(
  settings: IAgentPolicySettings,
): IAgentPolicy {
  return Object.freeze({
    mcpTool: CreateCheck(settings.mcpToolWhitelist, settings.mcpToolBlackList),
    enviTool: CreateCheck(
      settings.enviToolWhitelist,
      settings.enviToolBlacklist,
    ),
    skill: CreateCheck(settings.skillWhitelist, settings.skillBlacklist),
    instruction: CreateCheck(
      settings.instructionsWhitelist,
      settings.instructionsBlacklist,
    ),
  });
}
