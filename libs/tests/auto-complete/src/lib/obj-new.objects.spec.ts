import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Add class names for obj_new`, () => {
  it(`[auto generated] for all cases`, async () => {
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
      'apps/test/idl/auto-complete/obj_new.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 59, character: 16 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
      {
        label: '_extra = ',
        insertText: '_extra = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value: 'Support for additional keywords',
        },
      },
      { label: '!x', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!y', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!z', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!c', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!d', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!order', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!p', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!color', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!const', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!dpi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!dtor', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!false', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!map', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!null', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!pi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!radeg', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!true', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!values', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!err', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!error_state',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!error', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!err_string',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!except', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!mouse', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!msg_prefix',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!syserror',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!syserr_string',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!warn', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!cpu', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!debug_process_events',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!dir', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!dlm_path',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!edit_input',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!help_path',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!journal',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: '!make_dll',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!more', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!package_path',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!path', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!prompt', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!quiet', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!theme', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!version',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      {
        label: 'ENVIStretchParameters()',
        insertText: 'ENVIStretchParameters()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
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
    ];

    // verify results
    expect(expectedFound_0).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_0,
        )
      ).slice(0, 50),
    );
    // define position
    const position_1: Position = { line: 62, character: 17 };

    // define expected token we extract
    const expectedFound_1: CompletionItem[] = [
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIStretchParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageToImageRegistrationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildRasterPyramidsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateMaskFromVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVITopographicBreaklinesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertGeographicToMapCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVITask', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVectorRecordsToBoundingBoxTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMaximumLikelihoodClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFireFuelClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFilterTiePointsByFundamentalMatrixTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPointCloudMetadata',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromTileCountTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageIntersectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIQueryTaskCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBinaryGtThresholdRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIRadarBackscatterRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIStartENVIServerTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAutoChangeThresholdClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label:
          'ENVIGenerateTiePointsByMutualInformationWithOrthorectificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToSeparateROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromDistanceTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILabelEntropyTextureTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateGcPsFromTiePointsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgFindDevelopingHotspotsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPopulateCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByPixelTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIGeoJSON', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIDarkSubtractionCorrectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgRasterizeCropsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToCentROIdTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildTimeSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGrayscaleMorphologicalFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMahalanobisDistanceClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertMapToPixelCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIExportRasterToCadrgTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIflaashTask', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVideoToRasterSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICalculateGridDefinitionFromRasterUnionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILinearPercentStretchRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageThresholdToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIWorkflowStep',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
    ];

    // verify results
    expect(expectedFound_1).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_1,
        )
      ).slice(0, 50),
    );
    // define position
    const position_2: Position = { line: 65, character: 17 };

    // define expected token we extract
    const expectedFound_2: CompletionItem[] = [
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIStretchParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageToImageRegistrationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildRasterPyramidsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateMaskFromVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVITopographicBreaklinesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertGeographicToMapCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVITask', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVectorRecordsToBoundingBoxTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMaximumLikelihoodClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFireFuelClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFilterTiePointsByFundamentalMatrixTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPointCloudMetadata',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromTileCountTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageIntersectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIQueryTaskCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBinaryGtThresholdRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIRadarBackscatterRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIStartENVIServerTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAutoChangeThresholdClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label:
          'ENVIGenerateTiePointsByMutualInformationWithOrthorectificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToSeparateROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromDistanceTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILabelEntropyTextureTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateGcPsFromTiePointsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgFindDevelopingHotspotsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPopulateCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByPixelTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIGeoJSON', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIDarkSubtractionCorrectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgRasterizeCropsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToCentROIdTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildTimeSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGrayscaleMorphologicalFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMahalanobisDistanceClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertMapToPixelCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIExportRasterToCadrgTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIflaashTask', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVideoToRasterSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICalculateGridDefinitionFromRasterUnionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILinearPercentStretchRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageThresholdToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIWorkflowStep',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
    ];

    // verify results
    expect(expectedFound_2).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_2,
        )
      ).slice(0, 50),
    );
    // define position
    const position_3: Position = { line: 68, character: 17 };

    // define expected token we extract
    const expectedFound_3: CompletionItem[] = [
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIStretchParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageToImageRegistrationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildRasterPyramidsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateMaskFromVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByVectorTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVITopographicBreaklinesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertGeographicToMapCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVITask', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVectorRecordsToBoundingBoxTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMaximumLikelihoodClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFireFuelClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIFilterTiePointsByFundamentalMatrixTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPointCloudMetadata',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromTileCountTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVInnDiffusePanSharpeningTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageIntersectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIQueryTaskCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBinaryGtThresholdRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIRadarBackscatterRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIStartENVIServerTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAutoChangeThresholdClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label:
          'ENVIGenerateTiePointsByMutualInformationWithOrthorectificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToSeparateROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICreateSubrectsFromDistanceTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILabelEntropyTextureTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGenerateGcPsFromTiePointsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgFindDevelopingHotspotsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIPopulateCatalogTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIDiceRasterByPixelTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIGeoJSON', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIDarkSubtractionCorrectionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgRasterizeCropsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIVectorRecordsToCentROIdTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIBuildTimeSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIGrayscaleMorphologicalFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIMahalanobisDistanceClassificationTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIConvertMapToPixelCoordinatesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIExportRasterToCadrgTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'ENVIflaashTask', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIVideoToRasterSeriesTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVICalculateGridDefinitionFromRasterUnionTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVILinearPercentStretchRaster',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIImageThresholdToROITask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIWorkflowStep',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
    ];

    // verify results
    expect(expectedFound_3).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_3,
        )
      ).slice(0, 50),
    );
  });
});
