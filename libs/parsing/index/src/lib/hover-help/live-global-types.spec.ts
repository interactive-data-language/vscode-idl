import { CancellationToken } from '@idl/cancellation-tokens';
import { LogManager } from '@idl/logger';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { join } from 'path';

import { IDLIndex } from '../idl-index.class';

describe('live built-in class type display names', () => {
  it('normalizes property and inferred variable hovers after loading modules', async () => {
    const index = new IDLIndex(
      new LogManager({ alert: () => undefined }),
      0,
      false,
    );
    index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

    const code = [
      'e = envi(/headless)',
      '',
      'raster = e.openRaster()',
      '',
      'meta = raster.metadata',
      '',
      'ui = e.ui',
    ].join('\n');
    const file = join(process.cwd(), 'tmp', 'class-display-name-hover.pro');
    await index.indexProCode(file, code, new CancellationToken());

    for (const [line, character, expected] of [
      [4, 2, 'var meta: ENVIRasterMetadata'],
      [4, 20, 'prop ENVIRaster.metadata: ENVIRasterMetadata'],
      [6, 1, 'var ui: ENVIUI'],
      [6, 8, 'prop ENVI.ui: ENVIUI'],
    ] as const) {
      const hover = await index.getHoverHelp(file, code, { line, character });
      expect(hover?.contents).toEqual(expect.stringContaining(expected));
    }
  });
});
