import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Task auto complete`, () => {
  it(`[auto generated] to make sure they look nice`, async () => {
    // create index
    const index = new IDLIndex(
      new LogManager({
        alert: () => {
          // do nothing
        },
      }),
      0,
    );

    // specify filepath
    const filepath = GetExtensionPath(
      'apps/test/idl/auto-complete/task_functions.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 3, character: 8 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
      {
        label: "ENVITask('ImageToImageRegistration')",
        insertText: "ENVITask('ImageToImageRegistration')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildRasterPyramids')",
        insertText: "ENVITask('BuildRasterPyramids')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('GenerateMaskFromVector')",
        insertText: "ENVITask('GenerateMaskFromVector')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('DiceRasterByVector')",
        insertText: "ENVITask('DiceRasterByVector')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('TopographicBreaklines')",
        insertText: "ENVITask('TopographicBreaklines')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ConvertGeographicToMapCoordinates')",
        insertText: "ENVITask('ConvertGeographicToMapCoordinates')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: 'ENVITask()',
        insertText: 'ENVITask()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: "ENVITask('VectorRecordsToBoundingBox')",
        insertText: "ENVITask('VectorRecordsToBoundingBox')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('MaximumLikelihoodClassification')",
        insertText: "ENVITask('MaximumLikelihoodClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('VectorRecordsToROI')",
        insertText: "ENVITask('VectorRecordsToROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('FireFuelClassification')",
        insertText: "ENVITask('FireFuelClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('FilterTiePointsByFundamentalMatrix')",
        insertText: "ENVITask('FilterTiePointsByFundamentalMatrix')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('CreateSubrectsFromTileCount')",
        insertText: "ENVITask('CreateSubrectsFromTileCount')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('NNDiffusePanSharpening')",
        insertText: "ENVITask('NNDiffusePanSharpening')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ImageIntersection')",
        insertText: "ENVITask('ImageIntersection')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('QueryTaskCatalog')",
        insertText: "ENVITask('QueryTaskCatalog')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('StartENVIServer')",
        insertText: "ENVITask('StartENVIServer')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AutoChangeThresholdClassification')",
        insertText: "ENVITask('AutoChangeThresholdClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label:
          "ENVITask('GenerateTiePointsByMutualInformationWithOrthorectification')",
        insertText:
          "ENVITask('GenerateTiePointsByMutualInformationWithOrthorectification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('VectorRecordsToSeparateROI')",
        insertText: "ENVITask('VectorRecordsToSeparateROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('CreateSubrectsFromDistance')",
        insertText: "ENVITask('CreateSubrectsFromDistance')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('LabelEntropyTexture')",
        insertText: "ENVITask('LabelEntropyTexture')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('GenerateGCPsFromTiePoints')",
        insertText: "ENVITask('GenerateGCPsFromTiePoints')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgFindDevelopingHotspots')",
        insertText: "ENVITask('AgFindDevelopingHotspots')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('PopulateCatalog')",
        insertText: "ENVITask('PopulateCatalog')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('DiceRasterByPixel')",
        insertText: "ENVITask('DiceRasterByPixel')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('DarkSubtractionCorrection')",
        insertText: "ENVITask('DarkSubtractionCorrection')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgRasterizeCrops')",
        insertText: "ENVITask('AgRasterizeCrops')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('VectorRecordsToCentroid')",
        insertText: "ENVITask('VectorRecordsToCentroid')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildTimeSeries')",
        insertText: "ENVITask('BuildTimeSeries')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('GrayscaleMorphologicalFilter')",
        insertText: "ENVITask('GrayscaleMorphologicalFilter')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('MahalanobisDistanceClassification')",
        insertText: "ENVITask('MahalanobisDistanceClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ConvertMapToPixelCoordinates')",
        insertText: "ENVITask('ConvertMapToPixelCoordinates')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ExportRasterToCADRG')",
        insertText: "ENVITask('ExportRasterToCADRG')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('FLAASH')",
        insertText: "ENVITask('FLAASH')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('VideoToRasterSeries')",
        insertText: "ENVITask('VideoToRasterSeries')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('CalculateGridDefinitionFromRasterUnion')",
        insertText: "ENVITask('CalculateGridDefinitionFromRasterUnion')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ImageThresholdToROI')",
        insertText: "ENVITask('ImageThresholdToROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('LinearSpectralUnmixing')",
        insertText: "ENVITask('LinearSpectralUnmixing')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ExtractGeoJSONFromFile')",
        insertText: "ENVITask('ExtractGeoJSONFromFile')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('PercentThresholdClassification')",
        insertText: "ENVITask('PercentThresholdClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label:
          "ENVITask('AgCalculateAndRasterizeCropMetricsWithSpectralIndex')",
        insertText:
          "ENVITask('AgCalculateAndRasterizeCropMetricsWithSpectralIndex')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('MedianFilter')",
        insertText: "ENVITask('MedianFilter')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ExportCatalogToKML')",
        insertText: "ENVITask('ExportCatalogToKML')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BufferZone')",
        insertText: "ENVITask('BufferZone')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('TrainingClassificationStatistics')",
        insertText: "ENVITask('TrainingClassificationStatistics')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ExportCatalogToSTAC')",
        insertText: "ENVITask('ExportCatalogToSTAC')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ClassificationToPixelROI')",
        insertText: "ENVITask('ClassificationToPixelROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ApplyGainOffset')",
        insertText: "ENVITask('ApplyGainOffset')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BinaryMorphologicalFilter')",
        insertText: "ENVITask('BinaryMorphologicalFilter')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
    ];

    // verify results
    expect(expectedFound_0).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_0,
        )
      )
        .filter((item) => item?.label?.startsWith('ENVITask'))
        .slice(0, 50),
    );
  });
});
