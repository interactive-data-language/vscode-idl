import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

import { AddStructureDocs } from './helpers/add-structure-docs';
import { CreateGetSetPropertyMethods } from './helpers/create-get-set-property-methods';
import { ParsedToGlobal } from './helpers/parsed-to-global';
import { SetTaskTypes } from './helpers/set-task-types';
import { WriteGlobalArtifacts } from './helpers/write-global-artifacts';
import { LoadDocsParserInputs } from './load-docs-parser-inputs';
import { MergeGlobalsForTypes } from './overrides/globals-for-types';
import { UNKNOWN_GUESSES } from './type-guess/type-guess';

async function Main() {
  const inputs = LoadDocsParserInputs(process.cwd());

  console.log();
  console.log(
    'Parsing documentation from the catalogs and installations in docs-parser.config.json',
  );

  /** Get our global tokens to store in the language server */
  const global = await ParsedToGlobal(inputs);

  // marge manual entries for types
  if (inputs.some((input) => input.module === 'idl')) {
    MergeGlobalsForTypes(global);
  }

  // properly handle all task files
  await SetTaskTypes(global, inputs);

  // set all get/set property methods
  CreateGetSetPropertyMethods(global);

  // make sure all structures have docs
  AddStructureDocs(global);

  // write to disk
  WriteGlobalArtifacts(
    global,
    join(process.cwd(), 'resources', 'idl', 'routines'),
    inputs,
  );

  /**
   * We no longer need to save global display names, we just load it from disk
   * at runtime which is fast.
   *
   * It also reduces complexity since we now only store it once.
   */
  // /** Get the display names of all of our tokens */
  // const display = GlobalToDisplayNames(global);

  // // write to disk
  // writeFileSync(
  //   join(process.cwd(), 'resources/idl/routines/display.json'),
  //   JSON.stringify(display)
  // );

  // save all of our type overrides to disk, now that they have been updated
  // SaveTypeOverrides();

  const unknowns = join(process.cwd(), './parse-test/unknown.json');
  const unknownsDir = dirname(unknowns);
  if (!existsSync(unknownsDir)) {
    mkdirSync(unknownsDir, { recursive: true });
  }

  // write to disk
  writeFileSync(unknowns, JSON.stringify(UNKNOWN_GUESSES, null, 2));

  console.log('Done!');
  console.log('');
  console.log(
    'See "parse-test/unknowns.json" for a list of descriptions that have no data types for them',
  );
}

Main().catch((err) => {
  console.log(err);
  process.exit(1);
});
