import { z } from 'zod';

import { ENVI_FILE_EXTENSION_LOOKUP } from '../envi-file-extension.interface';
import { FACTORY_LOOKUP } from '../fix-envi-factory';

FACTORY_LOOKUP['deeplearninglabelraster'] = 'DeepLearningLabelRaster';

ENVI_FILE_EXTENSION_LOOKUP['deeplearninglabelraster'] = '.dat';
ENVI_FILE_EXTENSION_LOOKUP['envideeplearninglabelraster'] = '.dat';

/**
 * Returns an ENVI Deep Learning Label Raster task parameter for an ENVI Task MCP
 * Tool
 */
export function MCP_ENVIDeepLearningLabelRaster() {
  return z.object({
    factory: z.literal('DeepLearningLabelRaster'),
    url: z
      .string()
      .refine((val) => val.toLowerCase().endsWith('.dat'), {
        message: 'url must end with ".dat"',
      })
      .describe(
        `Provide a fully-qualified filepath to the dataset on disk. This will always be an ENVI formatted file and should have a ".dat" file extension.`,
      ),
    auxiliary_url: z
      .array(z.string())
      .describe(
        'If a file has any auxiliary files, specify them here. This would include files with the same base name as the url and extensions such as .enp or .hdr file. Auxiliary files MUST be included if they exist. ALWAYS check for header files.',
      )
      .optional(),
  });
}
