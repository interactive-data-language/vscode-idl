import type { GlobalDisplayNameLookup } from '@idl/parsing/routines';
import { basename, dirname } from 'path';

import type {
  IDocsByRoutine,
  IHTMLByRoutine,
  IRoutineDocs,
} from '../main.interface';
import type { IDocsContext, IDocsParserState } from './docs-context.interface';
import { HTMLToMarkdown } from './html-to-markdown';
import { ProcessParameters } from './process-parameters';
import { ResolveMethods } from './resolve-methods';
import { ResolveProperties } from './resolve-properties';
import { ResolveSuperclasses } from './resolve-superclasses';

const SKIP_SECTIONS = {
  'Version History': true,
  'API Version': true,
  'API&#160;Version': true,
  'See Also': true,
  Methods: true,
  Properties: true,
  Superclasses: true,
  Syntax: true, // will make on our own
};

/**
 * Converts parsed HTML back to documentation
 */
export async function HTMLToDocs(
  html: IHTMLByRoutine,
  file: string,
  lookup: GlobalDisplayNameLookup,
  context: IDocsContext,
  state: IDocsParserState,
): Promise<IDocsByRoutine> {
  // get the directory for our file
  const dir = dirname(file);

  // initialize output
  const allDocs: IDocsByRoutine = {};

  // get keys
  const keys = Object.keys(html);

  // process everything we extracted
  for (let i = 0; i < keys.length; i++) {
    // extract routine
    const routine = html[keys[i]];

    // initialize output
    const routineDocs: IRoutineDocs = {
      name: routine.name,
      link: `${dir
        .replace(context.onlineHelpDir, 'IDL_DOCS/..')
        .replace(/\\/g, '/')}/${encodeURI(basename(file))}`,
      docs: {},
      args: {},
      keywords: {},
      properties: {},
    };

    // process our docs
    const sections = Object.keys(routine.docs);
    for (let j = 0; j < sections.length; j++) {
      if (sections[j] in SKIP_SECTIONS) {
        switch (sections[j]) {
          case 'Methods':
            await ResolveMethods(
              allDocs,
              routine.name,
              routine.docs[sections[j]],
              dir,
              lookup,
              context,
              state,
            );
            break;
          case 'Properties':
            await ResolveProperties(
              routineDocs,
              routine.docs[sections[j]],
              dir,
              context,
            );
            break;
          case 'Superclasses':
            ResolveSuperclasses(
              routine.name,
              routine.docs[sections[j]],
              dir,
              context,
            );
            break;
          default:
            break;
        }
        continue;
      }
      routineDocs.docs[sections[j]] = HTMLToMarkdown(
        routine.docs[sections[j]],
        dir,
        context,
      );
    }

    // process our parameters
    routineDocs.args = await await ProcessParameters(
      routine.args,
      file,
      context,
    );
    routineDocs.keywords = await await ProcessParameters(
      routine.keywords,
      file,
      context,
    );
    routineDocs.properties = {
      ...routineDocs.properties,
      ...(await await ProcessParameters(routine.properties, file, context)),
    };

    // save output
    allDocs[keys[i]] = routineDocs;
  }

  return allDocs;
}
