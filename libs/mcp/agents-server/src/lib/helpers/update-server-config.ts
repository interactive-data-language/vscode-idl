import { ANALYTICS_REPOSITORY_REGISTRY } from '@idl/mcp/analytics-repository';
import type { IAgentServerConfig } from '@idl/types/agents';

/**
 * Updates server configuration across different server components
 */
export function UpdateServerConfig(config: IAgentServerConfig) {
  // make sure URLs always have a protocol so requests don't fail at runtime
  ANALYTICS_REPOSITORY_REGISTRY.setServers(
    config.packages.repositories.map((repo) => {
      const url = repo.url.trim();
      return {
        ...repo,
        url: /^https?:\/\//i.test(url) ? url : `http://${url}`,
      };
    }),
  );
}
