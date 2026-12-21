import type { MCPServer } from '@idl/mcp/server';
import { z } from 'zod';

import { RegisterMCPTool_OpenDatasetsInENVI } from './register-mcp-tool-open-datasets-in-envi';
import { RegisterMCPTool_QueryDatasetWithENVI } from './register-mcp-tool-query-dataset-with-envi';

jest.mock('../../register-all-mcp-tools', () => ({
  IS_ENVI_INSTALLED: true,
}));

describe.each([true, false])('ENVI dataset tools with slim=%s', (slim) => {
  const auxiliaryUrl = ['image.hdr'];
  const raster = {
    factory: 'URLRaster',
    url: 'image.dat',
    auxiliary_url: auxiliaryUrl,
    dataset_index: 1,
  };
  const vector = {
    factory: 'URLVector',
    url: 'vector.shp',
    auxiliary_url: ['vector.shx'],
  };

  it('registers open schemas and forwards datasets according to slim mode', async () => {
    const registerTool = jest.fn();
    const sendIDLRequest = jest.fn().mockResolvedValue({
      success: true,
      result: [{ auxiliary_url: auxiliaryUrl, url: 'image.dat' }],
    });
    const server = {
      registerTool,
      sendIDLRequest,
      slimENVIParameters: slim,
    } as unknown as MCPServer;
    RegisterMCPTool_OpenDatasetsInENVI(server);

    const [, info, callback] = registerTool.mock.calls[0];
    const schema = z.object(info.inputSchema);
    const jsonSchema = JSON.stringify(z.toJSONSchema(schema));
    expect(jsonSchema.includes('"auxiliary_url"')).toBe(!slim);

    const params = schema.parse({
      rasters: [{ ...raster, order: 0 }],
      vectors: [{ ...vector, order: 1 }],
    });
    const response = await callback({ executionId: 'open' }, params);
    expect(sendIDLRequest.mock.calls[0][0]).toBe('open');
    const datasets = sendIDLRequest.mock.calls[0][2].datasets;
    expect(datasets).toEqual([
      slim
        ? { factory: 'URLRaster', url: 'image.dat', dataset_index: 1 }
        : raster,
      slim ? { factory: 'URLVector', url: 'vector.shp' } : vector,
    ]);
    expect(JSON.parse(response.content[0].text).result).toEqual([
      slim
        ? { url: 'image.dat' }
        : { auxiliary_url: auxiliaryUrl, url: 'image.dat' },
    ]);
  });

  it('normalizes query results and controls auxiliary fields', async () => {
    const registerTool = jest.fn();
    const sendIDLRequest = jest.fn().mockResolvedValue({
      success: true,
      result: [
        {
          dataset: { factory: 'urlraster', auxiliary_url: auxiliaryUrl },
        },
      ],
    });
    const server = {
      registerTool,
      sendIDLRequest,
      slimENVIParameters: slim,
    } as unknown as MCPServer;
    RegisterMCPTool_QueryDatasetWithENVI(server);

    const [, info, callback] = registerTool.mock.calls[0];
    const schema = z.object(info.inputSchema);
    const jsonSchema = JSON.stringify(z.toJSONSchema(schema));
    expect(jsonSchema.includes('"auxiliary_url"')).toBe(!slim);

    const params = schema.parse({ raster });
    const response = await callback({ executionId: 'query' }, params);
    expect(sendIDLRequest.mock.calls[0][0]).toBe('query');
    expect(sendIDLRequest.mock.calls[0][2].dataset).toEqual(
      slim
        ? { factory: 'URLRaster', url: 'image.dat', dataset_index: 1 }
        : raster,
    );
    expect(JSON.parse(response.content[0].text).result).toEqual([
      {
        dataset: slim
          ? { factory: 'URLRaster' }
          : { factory: 'URLRaster', auxiliary_url: auxiliaryUrl },
      },
    ]);

    const spectralLibrary = {
      factory: 'URLSpectralLibrary',
      url: 'library.sli',
      auxiliary_url: 'library.hdr',
    };
    const parsed = schema.parse({ spectralLibrary });
    expect(parsed.spectralLibrary).toEqual(
      slim
        ? { factory: 'URLSpectralLibrary', url: 'library.sli' }
        : spectralLibrary,
    );
    expect(schema.parse({ vector }).vector).toEqual(
      slim ? { factory: 'URLVector', url: 'vector.shp' } : vector,
    );
  });
});
