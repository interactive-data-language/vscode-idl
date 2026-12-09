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
        label: 'a_correlate()',
        insertText: 'a_correlate',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'abs()',
        insertText: 'abs',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'acos()',
        insertText: 'acos',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'adapt_hist_equal()',
        insertText: 'adapt_hist_equal',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'alog()',
        insertText: 'alog',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'alog10()',
        insertText: 'alog10',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'alog2()',
        insertText: 'alog2',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'amoeba()',
        insertText: 'amoeba',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'app_user_dir()',
        insertText: 'app_user_dir',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'app_user_dir_query()',
        insertText: 'app_user_dir_query',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'arg_present()',
        insertText: 'arg_present',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'array_equal()',
        insertText: 'array_equal',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'array_indices()',
        insertText: 'array_indices',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'arrow()',
        insertText: 'arrow',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'ascii_template()',
        insertText: 'ascii_template',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'asdf_file()',
        insertText: 'asdf_file',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'asdf_ndarray()',
        insertText: 'asdf_ndarray',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'asdf_parse()',
        insertText: 'asdf_parse',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'asin()',
        insertText: 'asin',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'assoc()',
        insertText: 'assoc',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'atan()',
        insertText: 'atan',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'axis()',
        insertText: 'axis',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bandpass_filter()',
        insertText: 'bandpass_filter',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bandreject_filter()',
        insertText: 'bandreject_filter',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'barplot()',
        insertText: 'barplot',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'beseli()',
        insertText: 'beseli',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'beselj()',
        insertText: 'beselj',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'beselk()',
        insertText: 'beselk',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'besely()',
        insertText: 'besely',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'beta()',
        insertText: 'beta',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'BigFloat()',
        insertText: 'BigFloat',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'BigInteger()',
        insertText: 'BigInteger',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bilinear()',
        insertText: 'bilinear',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bin_date()',
        insertText: 'bin_date',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'binary_template()',
        insertText: 'binary_template',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bindgen()',
        insertText: 'bindgen',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'binomial()',
        insertText: 'binomial',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bit_ffs()',
        insertText: 'bit_ffs',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bit_population()',
        insertText: 'bit_population',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'blk_con()',
        insertText: 'blk_con',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'boolarr()',
        insertText: 'boolarr',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'boolean()',
        insertText: 'boolean',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'boxplot()',
        insertText: 'boxplot',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'broyden()',
        insertText: 'broyden',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bubbleplot()',
        insertText: 'bubbleplot',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'butterworth()',
        insertText: 'butterworth',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bytarr()',
        insertText: 'bytarr',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'byte()',
        insertText: 'byte',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bytscl()',
        insertText: 'bytscl',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
      },
      {
        label: 'bzip2_compress()',
        insertText: 'bzip2_compress',
        kind: 3,
        sortText: '40',
        detail: 'Function',
        command: { title: 'Cursor Adjust', command: 'cursorRight' },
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
