import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Verify auto-complete in structures`, () => {
  it(`[auto generated] for properties, property completion, and normal property completion`, async () => {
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
      'apps/test/idl/auto-complete/in_structures.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 17, character: 15 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
      {
        label: 'prop1',
        insertText: 'prop1:',
        kind: 5,
        sortText: '30',
        detail: 'Property of NYStruct',
        documentation: {
          kind: 'markdown',
          value: 'Placeholder docs for argument, keyword, or property',
        },
      },
      {
        label: 'prop2',
        insertText: 'prop2:',
        kind: 5,
        sortText: '30',
        detail: 'Property of NYStruct',
        documentation: {
          kind: 'markdown',
          value: 'Placeholder docs for argument, keyword, or property',
        },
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
    const position_1: Position = { line: 19, character: 22 };

    // define expected token we extract
    const expectedFound_1: CompletionItem[] = [
      {
        label: 'a',
        kind: 6,
        sortText: '20',
        detail: 'Variable',
        documentation: '',
      },
      {
        label: 'b',
        kind: 6,
        sortText: '20',
        detail: 'Variable',
        documentation: '',
      },
      {
        label: 'something',
        kind: 6,
        sortText: '20',
        detail: 'Variable',
        documentation: '',
      },
      {
        label: 'byte1',
        kind: 6,
        sortText: '20',
        detail: 'Variable',
        documentation: '',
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
    const position_2: Position = { line: 21, character: 47 };

    // define expected token we extract
    const expectedFound_2: CompletionItem[] = [
      {
        label: 'Axis::convertCoord()',
        insertText: 'convertCoord()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Axis::copyWindow()',
        insertText: 'copyWindow()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Barplot::convertCoord()',
        insertText: 'convertCoord()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Barplot::copyWindow()',
        insertText: 'copyWindow()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Barplot::getValueAtLocation()',
        insertText: 'getValueAtLocation()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Barplot::mapForward()',
        insertText: 'mapForward()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Barplot::mapInverse()',
        insertText: 'mapInverse()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::abs()',
        insertText: 'abs()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::cos()',
        insertText: 'cos()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::exp()',
        insertText: 'exp()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::log()',
        insertText: 'log()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::log10()',
        insertText: 'log10()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::log2()',
        insertText: 'log2()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::signum()',
        insertText: 'signum()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::sin()',
        insertText: 'sin()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::sqrt()',
        insertText: 'sqrt()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::tan()',
        insertText: 'tan()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::toDouble()',
        insertText: 'toDouble()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::toInteger()',
        insertText: 'toInteger()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigFloat::toString()',
        insertText: 'toString()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::bitLength()',
        insertText: 'bitLength()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::factorial()',
        insertText: 'factorial()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::gCD()',
        insertText: 'gCd()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::getPrimes()',
        insertText: 'getPrimes()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::getProperty()',
        insertText: 'getProperty()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::hashcode()',
        insertText: 'hashcode()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::isPowerOfTwo()',
        insertText: 'isPowerOfTwo()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::isPrime()',
        insertText: 'isPrime()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::lCM()',
        insertText: 'lCm()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::log10()',
        insertText: 'log10()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::log2()',
        insertText: 'log2()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::modInverse()',
        insertText: 'modInverse()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::modPower()',
        insertText: 'modPower()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::nextPrime()',
        insertText: 'nextPrime()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::prime()',
        insertText: 'prime()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::primorial()',
        insertText: 'primorial()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::random()',
        insertText: 'random()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::signum()',
        insertText: 'signum()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::sqrt()',
        insertText: 'sqrt()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::toDouble()',
        insertText: 'toDouble()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::toInteger()',
        insertText: 'toInteger()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'BigInteger::toString()',
        insertText: 'toString()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Boxplot::convertCoord()',
        insertText: 'convertCoord()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Boxplot::copyWindow()',
        insertText: 'copyWindow()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Boxplot::getValueAtLocation()',
        insertText: 'getValueAtLocation()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Boxplot::mapForward()',
        insertText: 'mapForward()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Boxplot::mapInverse()',
        insertText: 'mapInverse()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Bubbleplot::convertCoord()',
        insertText: 'convertCoord()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Bubbleplot::copyWindow()',
        insertText: 'copyWindow()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
      },
      {
        label: 'Bubbleplot::getValueAtLocation()',
        insertText: 'getValueAtLocation()',
        kind: 2,
        sortText: '40',
        detail: 'Function Method',
        command: { title: 'Cursor Adjust', command: 'cursorLeft' },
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
    const position_3: Position = { line: 24, character: 27 };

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
    // define position
    const position_4: Position = { line: 24, character: 28 };

    // define expected token we extract
    const expectedFound_4: CompletionItem[] = [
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
    expect(expectedFound_4).toEqual(
      (
        await index.getAutoComplete(
          filepath,
          await readFile(filepath, 'utf-8'),
          position_4,
        )
      ).slice(0, 50),
    );
  });
});
