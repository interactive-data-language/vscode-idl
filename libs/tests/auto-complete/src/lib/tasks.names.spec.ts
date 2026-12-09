import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Task auto complete`, () => {
  it(`[auto generated] to auto-populate task names`, async () => {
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
      'apps/test/idl/auto-complete/task_completion.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 3, character: 17 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
      {
        label: 'description = ',
        insertText: 'description = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: { kind: 'markdown', value: 'Text describing the task.' },
      },
      {
        label: 'display_name = ',
        insertText: 'display_name = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value: 'The name of the task as it appears in the user interface.',
        },
      },
      {
        label: 'error = ',
        insertText: 'error = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value:
            "Set this keyword to a named variable that will contain any error message issued during execution of this routine. If no error occurs, the ERROR variable will be set to a null string (`''`). If an error occurs and the routine is a function, then the function result will be undefined.\n\nWhen this keyword is not set and an error occurs, ENVI returns to the caller and execution halts. In this case, the error message is contained within !ERROR\\_STATE and can be caught using IDL's CATCH routine. See IDL Help for more information on !ERROR\\_STATE and CATCH.\n\nSee [Manage Errors](command:idl.docs.openLink?%7B%22link%22:%22IDL_DOCS/../Subsystems/envi/Content/ExtendCustomize/ProgrammingGuide/ErrorHandling.htm%22%7D) for more information on error handling in ENVI programming.",
        },
      },
      {
        label: 'name = ',
        insertText: 'name = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: { kind: 'markdown', value: 'The name of the task.' },
      },
      {
        label: 'revision = ',
        insertText: 'revision = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value:
            'A string with the semantic revision number of the task. As the task definition evolves over time, the changes will affect how the revision number is incremented.',
        },
      },
      {
        label: 'source_uri = ',
        insertText: 'source_uri = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value:
            'The path and filename of the `.task` file that defines the task. If the task was created programmatically using OBJ\\_NEW, then SOURCE\\_URI will be an empty string.',
        },
      },
      {
        label: 'tags = ',
        insertText: 'tags = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value:
            'A scalar string or an array of strings that help categorize the task. It can be empty with a value of !NULL.',
        },
      },
      { label: '!c', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!color', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!const', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!cpu', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!d', kind: 21, sortText: '90', detail: 'System Variable' },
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
      { label: '!dpi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!dtor', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!edit_input',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!err', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!err_string',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!error', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!error_state',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!except', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!false', kind: 21, sortText: '90', detail: 'System Variable' },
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
      { label: '!map', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!more', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!mouse', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!msg_prefix',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!null', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!order', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!p', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!package_path',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!path', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!pi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!prompt', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!quiet', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!radeg', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!syserr_string',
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
      { label: '!theme', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!true', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!values', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!version',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!warn', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!x', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!y', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!z', kind: 21, sortText: '90', detail: 'System Variable' },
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
    const position_1: Position = { line: 4, character: 16 };

    // define expected token we extract
    const expectedFound_1: CompletionItem[] = [
      {
        label: 'error = ',
        insertText: 'error = ',
        kind: 20,
        sortText: '10',
        detail: 'Keyword',
        documentation: {
          kind: 'markdown',
          value:
            "Set this keyword to a named variable that will contain any error message issued during execution. If no error occurs, the ERROR variable will be set to an empty string (`''`).\n\nWhen this keyword is not set and an error occurs, the function returns to the caller and execution halts. In this case, the error message is contained within !ERROR\\_STATE and can be caught using IDL's CATCH routine.",
        },
      },
      { label: '!c', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!color', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!const', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!cpu', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!d', kind: 21, sortText: '90', detail: 'System Variable' },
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
      { label: '!dpi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!dtor', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!edit_input',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!err', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!err_string',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!error', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!error_state',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!except', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!false', kind: 21, sortText: '90', detail: 'System Variable' },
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
      { label: '!map', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!more', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!mouse', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!msg_prefix',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!null', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!order', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!p', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!package_path',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!path', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!pi', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!prompt', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!quiet', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!radeg', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!syserr_string',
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
      { label: '!theme', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!true', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!values', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: '!version',
        kind: 21,
        sortText: '90',
        detail: 'System Variable',
      },
      { label: '!warn', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!x', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!y', kind: 21, sortText: '90', detail: 'System Variable' },
      { label: '!z', kind: 21, sortText: '90', detail: 'System Variable' },
      {
        label: 'a_correlate()',
        insertText: 'a_correlate()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'abs()',
        insertText: 'abs()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'acos()',
        insertText: 'acos()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'adapt_hist_equal()',
        insertText: 'adapt_hist_equal()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'alog()',
        insertText: 'alog()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'alog10()',
        insertText: 'alog10()',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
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
    const position_2: Position = { line: 7, character: 18 };

    // define expected token we extract
    const expectedFound_2: CompletionItem[] = [
      {
        label: 'AdditiveLeeAdaptiveFilter',
        insertText: 'AdditiveLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        insertText: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetrics',
        insertText: 'AgCalculateAndRasterizeCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetrics',
        insertText: 'AgCalculateAndRasterizeZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateCropMetrics',
        insertText: 'AgCalculateCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateGetisOrd',
        insertText: 'AgCalculateGetisOrd',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateZoneMetrics',
        insertText: 'AgCalculateZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgConvertZonesToShapefile',
        insertText: 'AgConvertZonesToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCountAndRasterizeCrops',
        insertText: 'AgCountAndRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateAndRasterizeCropLocationGrid',
        insertText: 'AgCreateAndRasterizeCropLocationGrid',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateZones',
        insertText: 'AgCreateZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropCount',
        insertText: 'AgCropCount',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropsToShapefile',
        insertText: 'AgCropsToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgDevelopingHotspotColorSlice',
        insertText: 'AgDevelopingHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgEnhanceCrops',
        insertText: 'AgEnhanceCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindAndRasterizeCropGaps',
        insertText: 'AgFindAndRasterizeCropGaps',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspots',
        insertText: 'AgFindDevelopingHotspots',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspotsWithSpectralIndex',
        insertText: 'AgFindDevelopingHotspotsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindRowsAndRemoveOutliers',
        insertText: 'AgFindRowsAndRemoveOutliers',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotAnalysis',
        insertText: 'AgHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotColorSlice',
        insertText: 'AgHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeCrops',
        insertText: 'AgRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeZones',
        insertText: 'AgRasterizeZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgriculturalStressClassification',
        insertText: 'AgriculturalStressClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgSpectralHotspotAnalysis',
        insertText: 'AgSpectralHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ApplyGainOffset',
        insertText: 'ApplyGainOffset',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToROI',
        insertText: 'ASCIIToROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToVector',
        insertText: 'ASCIIToVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AutoChangeThresholdClassification',
        insertText: 'AutoChangeThresholdClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BandMaxSubsetRaster',
        insertText: 'BandMaxSubsetRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryAutomaticThresholdRaster',
        insertText: 'BinaryAutomaticThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryGTThresholdRaster',
        insertText: 'BinaryGTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryLTThresholdRaster',
        insertText: 'BinaryLTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryMorphologicalFilter',
        insertText: 'BinaryMorphologicalFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BitErrorAdaptiveFilter',
        insertText: 'BitErrorAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BufferZone',
        insertText: 'BufferZone',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildBandStack',
        insertText: 'BuildBandStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildClassificationMaskFromVector',
        insertText: 'BuildClassificationMaskFromVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildDeepLearningRaster',
        insertText: 'BuildDeepLearningRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildGridDefinitionFromRaster',
        insertText: 'BuildGridDefinitionFromRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildIrregularGridMetaspatialRaster',
        insertText: 'BuildIrregularGridMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromClassification',
        insertText: 'BuildLabelRasterFromClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromROI',
        insertText: 'BuildLabelRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLayerStack',
        insertText: 'BuildLayerStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMetaspatialRaster',
        insertText: 'BuildMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMosaicRaster',
        insertText: 'BuildMosaicRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromAnnotation',
        insertText: 'BuildObjectDetectionRasterFromAnnotation',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromROI',
        insertText: 'BuildObjectDetectionRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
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
    const position_3: Position = { line: 8, character: 17 };

    // define expected token we extract
    const expectedFound_3: CompletionItem[] = [
      {
        label: 'ueryAllTasks',
        insertText: 'ueryAllTasks',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTaskCatalog',
        insertText: 'ueryTaskCatalog',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTask',
        insertText: 'ueryTask',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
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
    // define position
    const position_4: Position = { line: 11, character: 18 };

    // define expected token we extract
    const expectedFound_4: CompletionItem[] = [
      {
        label: 'AdditiveLeeAdaptiveFilter',
        insertText: 'AdditiveLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        insertText: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetrics',
        insertText: 'AgCalculateAndRasterizeCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetrics',
        insertText: 'AgCalculateAndRasterizeZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateCropMetrics',
        insertText: 'AgCalculateCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateGetisOrd',
        insertText: 'AgCalculateGetisOrd',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateZoneMetrics',
        insertText: 'AgCalculateZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgConvertZonesToShapefile',
        insertText: 'AgConvertZonesToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCountAndRasterizeCrops',
        insertText: 'AgCountAndRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateAndRasterizeCropLocationGrid',
        insertText: 'AgCreateAndRasterizeCropLocationGrid',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateZones',
        insertText: 'AgCreateZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropCount',
        insertText: 'AgCropCount',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropsToShapefile',
        insertText: 'AgCropsToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgDevelopingHotspotColorSlice',
        insertText: 'AgDevelopingHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgEnhanceCrops',
        insertText: 'AgEnhanceCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindAndRasterizeCropGaps',
        insertText: 'AgFindAndRasterizeCropGaps',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspots',
        insertText: 'AgFindDevelopingHotspots',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspotsWithSpectralIndex',
        insertText: 'AgFindDevelopingHotspotsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindRowsAndRemoveOutliers',
        insertText: 'AgFindRowsAndRemoveOutliers',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotAnalysis',
        insertText: 'AgHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotColorSlice',
        insertText: 'AgHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeCrops',
        insertText: 'AgRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeZones',
        insertText: 'AgRasterizeZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgriculturalStressClassification',
        insertText: 'AgriculturalStressClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgSpectralHotspotAnalysis',
        insertText: 'AgSpectralHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ApplyGainOffset',
        insertText: 'ApplyGainOffset',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToROI',
        insertText: 'ASCIIToROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToVector',
        insertText: 'ASCIIToVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AutoChangeThresholdClassification',
        insertText: 'AutoChangeThresholdClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BandMaxSubsetRaster',
        insertText: 'BandMaxSubsetRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryAutomaticThresholdRaster',
        insertText: 'BinaryAutomaticThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryGTThresholdRaster',
        insertText: 'BinaryGTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryLTThresholdRaster',
        insertText: 'BinaryLTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryMorphologicalFilter',
        insertText: 'BinaryMorphologicalFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BitErrorAdaptiveFilter',
        insertText: 'BitErrorAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BufferZone',
        insertText: 'BufferZone',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildBandStack',
        insertText: 'BuildBandStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildClassificationMaskFromVector',
        insertText: 'BuildClassificationMaskFromVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildDeepLearningRaster',
        insertText: 'BuildDeepLearningRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildGridDefinitionFromRaster',
        insertText: 'BuildGridDefinitionFromRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildIrregularGridMetaspatialRaster',
        insertText: 'BuildIrregularGridMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromClassification',
        insertText: 'BuildLabelRasterFromClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromROI',
        insertText: 'BuildLabelRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLayerStack',
        insertText: 'BuildLayerStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMetaspatialRaster',
        insertText: 'BuildMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMosaicRaster',
        insertText: 'BuildMosaicRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromAnnotation',
        insertText: 'BuildObjectDetectionRasterFromAnnotation',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromROI',
        insertText: 'BuildObjectDetectionRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
    ];

    // verify results
    expect(expectedFound_4).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_4,
        )
      ).slice(0, 50),
    );
    // define position
    const position_5: Position = { line: 12, character: 17 };

    // define expected token we extract
    const expectedFound_5: CompletionItem[] = [
      {
        label: 'ueryAllTasks',
        insertText: 'ueryAllTasks',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTaskCatalog',
        insertText: 'ueryTaskCatalog',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTask',
        insertText: 'ueryTask',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
    ];

    // verify results
    expect(expectedFound_5).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_5,
        )
      ).slice(0, 50),
    );
    // define position
    const position_6: Position = { line: 15, character: 18 };

    // define expected token we extract
    const expectedFound_6: CompletionItem[] = [
      {
        label: 'AdditiveLeeAdaptiveFilter',
        insertText: 'AdditiveLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        insertText: 'AdditiveMultiplicativeLeeAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetrics',
        insertText: 'AgCalculateAndRasterizeCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeCropMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetrics',
        insertText: 'AgCalculateAndRasterizeZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        insertText: 'AgCalculateAndRasterizeZoneMetricsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateCropMetrics',
        insertText: 'AgCalculateCropMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateGetisOrd',
        insertText: 'AgCalculateGetisOrd',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCalculateZoneMetrics',
        insertText: 'AgCalculateZoneMetrics',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgConvertZonesToShapefile',
        insertText: 'AgConvertZonesToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCountAndRasterizeCrops',
        insertText: 'AgCountAndRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateAndRasterizeCropLocationGrid',
        insertText: 'AgCreateAndRasterizeCropLocationGrid',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCreateZones',
        insertText: 'AgCreateZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropCount',
        insertText: 'AgCropCount',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgCropsToShapefile',
        insertText: 'AgCropsToShapefile',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgDevelopingHotspotColorSlice',
        insertText: 'AgDevelopingHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgEnhanceCrops',
        insertText: 'AgEnhanceCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindAndRasterizeCropGaps',
        insertText: 'AgFindAndRasterizeCropGaps',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspots',
        insertText: 'AgFindDevelopingHotspots',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindDevelopingHotspotsWithSpectralIndex',
        insertText: 'AgFindDevelopingHotspotsWithSpectralIndex',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgFindRowsAndRemoveOutliers',
        insertText: 'AgFindRowsAndRemoveOutliers',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotAnalysis',
        insertText: 'AgHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgHotspotColorSlice',
        insertText: 'AgHotspotColorSlice',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeCrops',
        insertText: 'AgRasterizeCrops',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgRasterizeZones',
        insertText: 'AgRasterizeZones',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgriculturalStressClassification',
        insertText: 'AgriculturalStressClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AgSpectralHotspotAnalysis',
        insertText: 'AgSpectralHotspotAnalysis',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ApplyGainOffset',
        insertText: 'ApplyGainOffset',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToROI',
        insertText: 'ASCIIToROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'ASCIIToVector',
        insertText: 'ASCIIToVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'AutoChangeThresholdClassification',
        insertText: 'AutoChangeThresholdClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BandMaxSubsetRaster',
        insertText: 'BandMaxSubsetRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryAutomaticThresholdRaster',
        insertText: 'BinaryAutomaticThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryGTThresholdRaster',
        insertText: 'BinaryGTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryLTThresholdRaster',
        insertText: 'BinaryLTThresholdRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BinaryMorphologicalFilter',
        insertText: 'BinaryMorphologicalFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BitErrorAdaptiveFilter',
        insertText: 'BitErrorAdaptiveFilter',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BufferZone',
        insertText: 'BufferZone',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildBandStack',
        insertText: 'BuildBandStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildClassificationMaskFromVector',
        insertText: 'BuildClassificationMaskFromVector',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildDeepLearningRaster',
        insertText: 'BuildDeepLearningRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildGridDefinitionFromRaster',
        insertText: 'BuildGridDefinitionFromRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildIrregularGridMetaspatialRaster',
        insertText: 'BuildIrregularGridMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromClassification',
        insertText: 'BuildLabelRasterFromClassification',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLabelRasterFromROI',
        insertText: 'BuildLabelRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildLayerStack',
        insertText: 'BuildLayerStack',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMetaspatialRaster',
        insertText: 'BuildMetaspatialRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildMosaicRaster',
        insertText: 'BuildMosaicRaster',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromAnnotation',
        insertText: 'BuildObjectDetectionRasterFromAnnotation',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
      {
        label: 'BuildObjectDetectionRasterFromROI',
        insertText: 'BuildObjectDetectionRasterFromROI',
        kind: 5,
        sortText: '40',
        detail: 'ENVI Task',
      },
    ];

    // verify results
    expect(expectedFound_6).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_6,
        )
      ).slice(0, 50),
    );
    // define position
    const position_7: Position = { line: 16, character: 17 };

    // define expected token we extract
    const expectedFound_7: CompletionItem[] = [
      {
        label: 'ueryAllTasks',
        insertText: 'ueryAllTasks',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTaskCatalog',
        insertText: 'ueryTaskCatalog',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
      {
        label: 'ueryTask',
        insertText: 'ueryTask',
        kind: 5,
        sortText: '40',
        detail: 'IDL Task',
      },
    ];

    // verify results
    expect(expectedFound_7).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_7,
        )
      ).slice(0, 50),
    );
  });
});
