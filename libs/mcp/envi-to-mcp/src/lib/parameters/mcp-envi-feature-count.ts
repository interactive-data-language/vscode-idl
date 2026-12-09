import { z } from 'zod';

import { ENVI_FILE_EXTENSION_LOOKUP } from '../envi-file-extension.interface';
import { FACTORY_LOOKUP } from '../fix-envi-factory';

FACTORY_LOOKUP['featurecount'] = 'FeatureCount';

ENVI_FILE_EXTENSION_LOOKUP['featurecount'] = '.efc';
ENVI_FILE_EXTENSION_LOOKUP['envifeaturecount'] = '.efc';

/**
 * Returns an ENVI Feature Count MCP parameter
 */
export function MCP_ENVIFeatureCount() {
  return z.object({
    factory: z.literal('FeatureCount'),
    url: z
      .string()
      .refine((val) => val.toLowerCase().endsWith('.efc'), {
        message: 'url must end with ".efc"',
      })
      .describe(
        `Provide a fully-qualified filepath to the feature count file disk. Should end with a ".efc" extension.`,
      ),
  });
}
