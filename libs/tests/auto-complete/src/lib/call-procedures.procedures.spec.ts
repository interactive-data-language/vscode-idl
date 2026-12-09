import { GetExtensionPath } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { readFile } from 'fs/promises';
import type { CompletionItem, Position } from 'vscode-languageserver-types';

IDL_INDEX_OPTIONS.IS_TEST = true;

describe(`[auto generated] Add names of procedures that we can auto-complete`, () => {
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
      'apps/test/idl/auto-complete/call_procedure.pro',
    );

    // add file to index
    await index.indexFile(filepath);

    // define position
    const position_0: Position = { line: 3, character: 14 };

    // define expected token we extract
    const expectedFound_0: CompletionItem[] = [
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
      { label: 'annotate', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'asdf_write', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'bar_plot', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_axpy', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_gemm', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'box_cursor', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'break', kind: 3, sortText: '40', detail: 'Procedure' },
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
    const position_1: Position = { line: 6, character: 17 };

    // define expected token we extract
    const expectedFound_1: CompletionItem[] = [
      { label: 'annotate', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'asdf_write', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'bar_plot', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_axpy', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_gemm', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'box_cursor', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'break', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'breakpoint', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'byteorder', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'caldat', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'calendar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'call_procedure', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'catch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cd', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attdelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attget', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_attget_entry',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_attinq', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_close', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_compression',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_control', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_delete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_doc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch16', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_lib_info', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_set_cdf27_backward_compatible',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_md5checksum',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_validate',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_tt2000', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_vardelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget1', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'choldc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cir_3pnt', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'class_doit', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'close', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cmyk_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'color_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'colortable', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'common_delvar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'compile_code', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'constrained_min',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'copy_lun', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cpu', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'create_view', kind: 3, sortText: '40', detail: 'Procedure' },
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
    const position_2: Position = { line: 9, character: 17 };

    // define expected token we extract
    const expectedFound_2: CompletionItem[] = [
      { label: 'annotate', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'asdf_write', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'bar_plot', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_axpy', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_gemm', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'box_cursor', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'break', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'breakpoint', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'byteorder', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'caldat', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'calendar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'call_procedure', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'catch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cd', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attdelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attget', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_attget_entry',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_attinq', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_close', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_compression',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_control', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_delete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_doc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch16', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_lib_info', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_set_cdf27_backward_compatible',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_md5checksum',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_validate',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_tt2000', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_vardelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget1', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'choldc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cir_3pnt', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'class_doit', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'close', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cmyk_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'color_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'colortable', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'common_delvar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'compile_code', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'constrained_min',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'copy_lun', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cpu', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'create_view', kind: 3, sortText: '40', detail: 'Procedure' },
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
    const position_3: Position = { line: 12, character: 17 };

    // define expected token we extract
    const expectedFound_3: CompletionItem[] = [
      { label: 'annotate', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'asdf_write', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'bar_plot', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_axpy', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'blas_gemm', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'box_cursor', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'break', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'breakpoint', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'byteorder', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'caldat', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'calendar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'call_procedure', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'catch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cd', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attdelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attget', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_attget_entry',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_attinq', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_attrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_close', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_compression',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_control', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_delete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_doc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_epoch16', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_lib_info', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'cdf_set_cdf27_backward_compatible',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_md5checksum',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      {
        label: 'cdf_set_validate',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'cdf_tt2000', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_vardelete', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varget1', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varput', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cdf_varrename', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'choldc', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cir_3pnt', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'class_doit', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'close', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cmyk_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'color_convert', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'colortable', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'common_delvar', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'compile_code', kind: 3, sortText: '40', detail: 'Procedure' },
      {
        label: 'constrained_min',
        kind: 3,
        sortText: '40',
        detail: 'Procedure',
      },
      { label: 'copy_lun', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'cpu', kind: 3, sortText: '40', detail: 'Procedure' },
      { label: 'create_view', kind: 3, sortText: '40', detail: 'Procedure' },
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
