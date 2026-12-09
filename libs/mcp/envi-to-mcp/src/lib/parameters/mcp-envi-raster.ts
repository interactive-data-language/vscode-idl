import { z } from 'zod';

import { ENVI_FILE_EXTENSION_LOOKUP } from '../envi-file-extension.interface';
import { FACTORY_LOOKUP } from '../fix-envi-factory';

FACTORY_LOOKUP['urlraster'] = 'URLRaster';

ENVI_FILE_EXTENSION_LOOKUP['urlraster'] = '.dat';
ENVI_FILE_EXTENSION_LOOKUP['enviraster'] = '.dat';

/**
 * Returns an ENVI Raster task parameter for an ENVI Task MCP
 * Tool
 */
export function MCP_ENVIRaster() {
  return z.object({
    factory: z.literal('URLRaster'),
    url: z
      .string()
      .describe(
        `Provide a fully-qualified filepath to the dataset on disk. Common extensions to use: .dat, .img, .hsi, .tif, .nitf, .ntf. For complex file formats (Sentinel 2, Landsat), retrieve the IDL resource "resource-raster-formats" for more information.`,
      ),
    auxiliary_url: z
      .array(z.string())
      .describe(
        'If a file has any auxiliary files, specify them here. This would include files with the same base name as the url and extensions such as .enp or .hdr file. Auxiliary files MUST be included if they exist. ALWAYS check for header files.',
      )
      .optional(),
    dataset_index: z
      .number()
      .describe(
        'If a raster has more than one dataset present, optionally specify the zero-based index of which image to open. Applicable to file types like NITF, Sentinel 2, or similar where multi-resolutions or images are present in a single file.',
      )
      .optional(),
  });
}
