import { IDL_LOGGER } from '@idl/vscode/logger';
import { access } from 'fs/promises';
import { type ExtensionContext, extensions } from 'vscode';

interface ICodeSpellCheckerAPI {
  /** Import a CSpell configuration by absolute path. */
  registerConfig(path: string): void;
}

/** Register the bundled IDL dictionary when Code Spell Checker is installed. */
export async function RegisterCSpellDictionary(
  ctx: ExtensionContext,
): Promise<void> {
  const extension = extensions.getExtension<ICodeSpellCheckerAPI>(
    'streetsidesoftware.code-spell-checker',
  );
  if (extension === undefined) {
    return;
  }

  const config = ctx.asAbsolutePath('dist/cspell/cspell-ext.json');
  try {
    await access(config);
    const api = await extension.activate();
    api.registerConfig(config);
  } catch (err) {
    IDL_LOGGER.log({
      type: 'warn',
      content: [
        `Could not register the IDL dictionary with CSpell: ${config}`,
        err,
      ],
    });
  }
}
