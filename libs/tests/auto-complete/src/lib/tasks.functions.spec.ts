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
        label: "ENVITask('AdditiveLeeAdaptiveFilter')",
        insertText: "ENVITask('AdditiveLeeAdaptiveFilter')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AdditiveMultiplicativeLeeAdaptiveFilter')",
        insertText: "ENVITask('AdditiveMultiplicativeLeeAdaptiveFilter')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCalculateAndRasterizeCropMetrics')",
        insertText: "ENVITask('AgCalculateAndRasterizeCropMetrics')",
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
        label: "ENVITask('AgCalculateAndRasterizeZoneMetrics')",
        insertText: "ENVITask('AgCalculateAndRasterizeZoneMetrics')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label:
          "ENVITask('AgCalculateAndRasterizeZoneMetricsWithSpectralIndex')",
        insertText:
          "ENVITask('AgCalculateAndRasterizeZoneMetricsWithSpectralIndex')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCalculateCropMetrics')",
        insertText: "ENVITask('AgCalculateCropMetrics')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCalculateGetisOrd')",
        insertText: "ENVITask('AgCalculateGetisOrd')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCalculateZoneMetrics')",
        insertText: "ENVITask('AgCalculateZoneMetrics')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgConvertZonesToShapefile')",
        insertText: "ENVITask('AgConvertZonesToShapefile')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCountAndRasterizeCrops')",
        insertText: "ENVITask('AgCountAndRasterizeCrops')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCreateAndRasterizeCropLocationGrid')",
        insertText: "ENVITask('AgCreateAndRasterizeCropLocationGrid')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCreateZones')",
        insertText: "ENVITask('AgCreateZones')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCropCount')",
        insertText: "ENVITask('AgCropCount')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgCropsToShapefile')",
        insertText: "ENVITask('AgCropsToShapefile')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgDevelopingHotspotColorSlice')",
        insertText: "ENVITask('AgDevelopingHotspotColorSlice')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgEnhanceCrops')",
        insertText: "ENVITask('AgEnhanceCrops')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgFindAndRasterizeCropGaps')",
        insertText: "ENVITask('AgFindAndRasterizeCropGaps')",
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
        label: "ENVITask('AgFindDevelopingHotspotsWithSpectralIndex')",
        insertText: "ENVITask('AgFindDevelopingHotspotsWithSpectralIndex')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgFindRowsAndRemoveOutliers')",
        insertText: "ENVITask('AgFindRowsAndRemoveOutliers')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgHotspotAnalysis')",
        insertText: "ENVITask('AgHotspotAnalysis')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgHotspotColorSlice')",
        insertText: "ENVITask('AgHotspotColorSlice')",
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
        label: "ENVITask('AgRasterizeZones')",
        insertText: "ENVITask('AgRasterizeZones')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgriculturalStressClassification')",
        insertText: "ENVITask('AgriculturalStressClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('AgSpectralHotspotAnalysis')",
        insertText: "ENVITask('AgSpectralHotspotAnalysis')",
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
        label: "ENVITask('ASCIIToROI')",
        insertText: "ENVITask('ASCIIToROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('ASCIIToVector')",
        insertText: "ENVITask('ASCIIToVector')",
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
        label: "ENVITask('BandMaxSubsetRaster')",
        insertText: "ENVITask('BandMaxSubsetRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BinaryAutomaticThresholdRaster')",
        insertText: "ENVITask('BinaryAutomaticThresholdRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BinaryGTThresholdRaster')",
        insertText: "ENVITask('BinaryGTThresholdRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BinaryLTThresholdRaster')",
        insertText: "ENVITask('BinaryLTThresholdRaster')",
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
      {
        label: "ENVITask('BitErrorAdaptiveFilter')",
        insertText: "ENVITask('BitErrorAdaptiveFilter')",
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
        label: "ENVITask('BuildBandStack')",
        insertText: "ENVITask('BuildBandStack')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildClassificationMaskFromVector')",
        insertText: "ENVITask('BuildClassificationMaskFromVector')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildDeepLearningRaster')",
        insertText: "ENVITask('BuildDeepLearningRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildGridDefinitionFromRaster')",
        insertText: "ENVITask('BuildGridDefinitionFromRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildIrregularGridMetaspatialRaster')",
        insertText: "ENVITask('BuildIrregularGridMetaspatialRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildLabelRasterFromClassification')",
        insertText: "ENVITask('BuildLabelRasterFromClassification')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildLabelRasterFromROI')",
        insertText: "ENVITask('BuildLabelRasterFromROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildLayerStack')",
        insertText: "ENVITask('BuildLayerStack')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildMetaspatialRaster')",
        insertText: "ENVITask('BuildMetaspatialRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildMosaicRaster')",
        insertText: "ENVITask('BuildMosaicRaster')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildObjectDetectionRasterFromAnnotation')",
        insertText: "ENVITask('BuildObjectDetectionRasterFromAnnotation')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: "ENVITask('BuildObjectDetectionRasterFromROI')",
        insertText: "ENVITask('BuildObjectDetectionRasterFromROI')",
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
