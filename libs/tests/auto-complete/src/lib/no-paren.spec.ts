import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Exclude parentheses`, () => {
  it(`[auto generated] for functions and function methods`, async () => {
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
      'apps/test/idl/auto-complete/examples.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 10, character: 9 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
      {
        label: 'ENVIStretchParameters()',
        insertText: 'ENVIStretchParameters',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
      {
        label: "ENVITask('ConvertGeographicToMapCoordinates')",
        insertText: "ENVITask('ConvertGeographicToMapCoordinates')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: 'ENVITask()',
        insertText: 'ENVITask',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'ENVIAbortable()',
        insertText: 'ENVIAbortable',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
        label: 'ENVINNDiffusePanSharpeningRaster()',
        insertText: 'ENVINNDiffusePanSharpeningRaster',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
        label: 'ENVIBinaryGTThresholdRaster()',
        insertText: 'ENVIBinaryGTThresholdRaster',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'ENVIRadarBackscatterRaster()',
        insertText: 'ENVIRadarBackscatterRaster',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
        label: 'ENVIAgCropCount()',
        insertText: 'ENVIAgCropCount',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
        label: 'ENVIGeoJSON()',
        insertText: 'ENVIGeoJSON',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: "ENVITask('DarkSubtractionCorrection')",
        insertText: "ENVITask('DarkSubtractionCorrection')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: 'ENVINITFQuerySensorModels()',
        insertText: 'ENVINITFQuerySensorModels',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
        label: 'ENVILinearPercentStretchRaster()',
        insertText: 'ENVILinearPercentStretchRaster',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: "ENVITask('ImageThresholdToROI')",
        insertText: "ENVITask('ImageThresholdToROI')",
        kind: 3,
        sortText: '40',
        detail: 'Function',
      },
      {
        label: 'ENVIBroadcastChannel()',
        insertText: 'ENVIBroadcastChannel',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'ENVIWorkflowStep()',
        insertText: 'ENVIWorkflowStep',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: "ENVITask('LinearSpectralUnmixing')",
        insertText: "ENVITask('LinearSpectralUnmixing')",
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
    const position_1: Position = { line: 11, character: 12 };

    // define expected token we extract
    const expectedFound_1: CompletionItem[] = [
      {
        label: 'IDLgrSurface::getCTM()',
        insertText: 'getCtm',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::editUserDefProperty()',
        insertText: 'editUserDefProperty',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::getFullIdentifier()',
        insertText: 'getFullIdentifier',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::getPropertyByIdentifier()',
        insertText: 'getPropertyByIdentifier',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::queryProperty()',
        insertText: 'queryProperty',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
    const position_2: Position = { line: 12, character: 14 };

    // define expected token we extract
    const expectedFound_2: CompletionItem[] = [
      {
        label: 'IDLgrSurface::getCTM()',
        insertText: 'getCtm',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::editUserDefProperty()',
        insertText: 'editUserDefProperty',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::getFullIdentifier()',
        insertText: 'getFullIdentifier',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::getPropertyByIdentifier()',
        insertText: 'getPropertyByIdentifier',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'IDLitComponent::queryProperty()',
        insertText: 'queryProperty',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
  });
});
