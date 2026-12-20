import { LogManager } from '@idl/logger';

import { MCPTaskRegistry } from './mcp-task-registry.class';

describe('MCPTaskRegistry output sanitization', () => {
  it.each([true, false])('normalizes output with slim=%s', (slim) => {
    const registry = new MCPTaskRegistry({
      logger: new LogManager({ alert: () => undefined }, []),
      slim,
    });
    const output = {
      datasets: [{ factory: 'urlraster', auxiliary_url: ['image.hdr'] }],
    };

    registry.sanitizeOutputParameters(output);

    expect(output.datasets).toEqual([
      slim
        ? { factory: 'URLRaster' }
        : { factory: 'URLRaster', auxiliary_url: ['image.hdr'] },
    ]);
  });
});
