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
      { label: '!cpu', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!d', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!error_state', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!make_dll', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!map', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!mouse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!p', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!values', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!version', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!warn', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Arrow', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_File', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_Ndarray', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Axis', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Barplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigFloat', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigInteger', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Boxplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Bubbleplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Byte', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Cli_Progress', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Clipboard', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Colorbar', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Complex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ComplexNumber', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Contour', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Dictionary', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Double', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'DoubleComplex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3De', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLasHeader', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLidar', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'E3DLidarPointFilter',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DLidarSpatialRef',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductionParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductsInfo',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'Ellipse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVI', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIAbortableTaskFromProcedure',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveMultiplicativeLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateCropMetrics',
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
      { label: '!cpu', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!d', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!error_state', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!make_dll', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!map', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!mouse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!p', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!values', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!version', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!warn', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Arrow', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_File', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_Ndarray', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Axis', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Barplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigFloat', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigInteger', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Boxplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Bubbleplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Byte', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Cli_Progress', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Clipboard', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Colorbar', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Complex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ComplexNumber', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Contour', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Dictionary', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Double', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'DoubleComplex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3De', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLasHeader', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLidar', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'E3DLidarPointFilter',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DLidarSpatialRef',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductionParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductsInfo',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'Ellipse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVI', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIAbortableTaskFromProcedure',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveMultiplicativeLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateCropMetrics',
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
      { label: '!cpu', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!d', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!error_state', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!make_dll', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!map', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!mouse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!p', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!values', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!version', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!warn', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!x', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!y', kind: 7, sortText: '10', detail: 'Structure' },
      { label: '!z', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Arrow', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_File', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Asdf_Ndarray', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Axis', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Barplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigFloat', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'BigInteger', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Boxplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Bubbleplot', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Byte', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Cli_Progress', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Clipboard', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Colorbar', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Complex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ComplexNumber', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Contour', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Dictionary', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'Double', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'DoubleComplex', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3De', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLasHeader', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'E3DLidar', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'E3DLidarPointFilter',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DLidarSpatialRef',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductionParameters',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'E3DProductsInfo',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      { label: 'Ellipse', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVI', kind: 7, sortText: '10', detail: 'Structure' },
      { label: 'ENVIAbortable', kind: 7, sortText: '10', detail: 'Structure' },
      {
        label: 'ENVIAbortableTaskFromProcedure',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAdditiveMultiplicativeLeeAdaptiveFilterTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeCropMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateAndRasterizeZoneMetricsWithSpectralIndexTask',
        kind: 7,
        sortText: '10',
        detail: 'Structure',
      },
      {
        label: 'ENVIAgCalculateCropMetrics',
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
