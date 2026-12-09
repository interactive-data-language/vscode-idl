import {
  DEFAULT_ASSEMBLER_OPTIONS,
  type FormatterType,
  type IAssemblerOptions,
} from '@idl/assembling/config';
import { CancellationToken } from '@idl/cancellation-tokens';
import { GetExtensionPath, type IFolderRecursion } from '@idl/idl/files';
import {
  IDL_LSP_LOG,
  IDL_WORKER_THREAD_CONSOLE,
  type LogManager,
} from '@idl/logger';
import type {
  IDLNotebookDocument,
  IParsedIDLNotebook,
} from '@idl/notebooks/shared';
import { Parser } from '@idl/parser';
import { GetIncludeFile } from '@idl/parsing/syntax-tree';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadConfig } from '@idl/schemas/idlformat';
import { LoadTask } from '@idl/schemas/tasks';
import {
  IDL_FILE_TYPE_LOOKUP,
  IDL_FORMAT_LEGACY_URI,
  IDL_FORMAT_URI,
  IDLFileHelper,
} from '@idl/shared/extension';
import { NODE_MEMORY_CONFIG } from '@idl/system-memory';
import type { IncludeToken } from '@idl/tokenizer';
import { IDL_TRANSLATION } from '@idl/translation';
import {
  GLOBAL_TOKEN_SOURCE_LOOKUP,
  type GlobalTokens,
  type GlobalTokenSource,
  type GlobalTokenType,
} from '@idl/types/idl-data-types';
import {
  DEFAULT_DISABLED_PROBLEMS,
  type IDisabledProblems,
  type SyntaxProblems,
} from '@idl/types/problem-codes';
import type { IParsed, TreeToken } from '@idl/types/syntax-tree';
import {
  DEFAULT_IDL_EXTENSION_CONFIG,
  type IDLExtensionConfig,
} from '@idl/vscode/extension-config';
import {
  type GetAutoCompleteResponse,
  type GetSemanticTokensResponse,
  type GetTokenDefResponse,
  type ILSPWorkerThreadPool,
  type LoadGlobalResponse,
  LSP_WORKER_THREAD_MESSAGE_LOOKUP,
  type LSPWorkerThreadMessage,
  type ParseFilesFastResponse,
  type ParseFilesResponse,
  type PostProcessFilesResponse,
  type RemoveFilesResponse,
  type TrackGlobalTokensPayload,
  type TrackGlobalTokensResponse,
} from '@idl/workers/parsing';
import { WorkerIOPool } from '@idl/workers/workerio';
import { copy } from 'fast-copy';
import { deepEqual } from 'fast-equals';
import { existsSync, readFileSync } from 'fs';
import { cpus, platform } from 'os';
import { basename, dirname, join } from 'path';
import { performance } from 'perf_hooks';
import { NotebookCellKind } from 'vscode-languageserver';
import type { DocumentSymbol, Position } from 'vscode-languageserver-types';
import { Worker } from 'worker_threads';

import { BuildCompletionItems } from './auto-complete/build-completion-items';
import { GetAutoComplete } from './auto-complete/get-auto-complete';
import { ChangeDetection } from './change-detection/change-detection';
import { ProcessChangeDetectionResults } from './change-detection/process-change-detection-results';
import { GetParsedNotebook } from './get-parsed/get-parsed-notebook';
import { GetParsedNotebookCell } from './get-parsed/get-parsed-notebook-cell';
import { GetParsedPROCode } from './get-parsed/get-parsed-pro-code';
import { WorkerParseNotebook } from './get-parsed/worker-parse-notebook';
import { GlobalIndex } from './global-index.class';
import { GetCodeSemanticTokens } from './helpers/get-code-semantic-tokens';
import { GetSyntaxProblems } from './helpers/get-syntax-problems';
import { PopulateNotebookVariables } from './helpers/populate-notebook-variables';
import { ResetGlobalDisplayNames } from './helpers/reset-global-display-names';
import { ResolveNotebookVariablesFromProcedures } from './helpers/resolve-notebook-variables-from-procedures';
import { SplitFiles } from './helpers/split-files';
import { GetHoverHelpFromLookup } from './hover-help/get-hover-help-from-lookup';
import { GetHoverHelpLookup } from './hover-help/get-hover-help-lookup';
import {
  DEFAULT_INDEX_PRO_CODE_OPTIONS,
  IDL_INDEX_OPTIONS,
  type IIndexProCodeOptions,
  type IIndexWorkspaceStats,
} from './idl-index.interface';
import { IDLParsedCache } from './idl-parsed-cache.class';
import { IDL_GLOBAL_TOKENS, LoadGlobal } from './load-global/load-global';
import { OnParseEventManager } from './on-parse-event-manager.class';
import { GetCodeOutline } from './outline/get-code-outline';
import { PostProcessParsed } from './post-process/post-process-parsed';
import { GetTokenDefinition } from './token-definition/get-token-definition';

/**
 * Auto-pick the number of workers. On higher-end machines, doesn't
 * change much over 4 workers.
 */
export const NUM_WORKERS = Math.min(
  Math.ceil(Math.max(cpus().length, 1) / 2),
  6,
);

/**
 * Class that manages the creation of an index from all IDL code
 */
export class IDLIndex {
  /**
   * Track changed files that we need to sync problems for regarding
   * global tokens (i.e. duplicate problems)
   */
  changedFiles: { [key: string]: boolean } = {};

  /**
   * The types of files that we have
   */
  fileTypes = IDL_FILE_TYPE_LOOKUP;

  /**
   * Global token index and searching tool
   */
  globalIndex = new GlobalIndex();

  /**
   * Our worker pool to share the load of parsing code
   */
  indexerPool: ILSPWorkerThreadPool<LSPWorkerThreadMessage>;

  /**
   * All of the files that we are aware of. Either we have processed them
   * or found them and they came to us in a message from our parent process
   */
  knownFiles: { [key: string]: undefined } = {};

  /**
   * Statistics from when we call indexWorkspace()
   */
  lastWorkspaceIndexStats: IIndexWorkspaceStats = {
    haveStats: false,
    linesPro: 0,
    nConfig: 0,
    nNotebook: 0,
    nPro: 0,
    nSave: 0,
    nTask: 0,
    timeConfig: 0,
    timeNotebook: 0,
    timePro: 0,
    timeSave: 0,
    timeSearch: 0,
    timeTask: 0,
    timeTotal: 0,
  };

  /**
   * Class for logging nicely formatted text to the console and/or files
   */
  log: LogManager;

  /**
   * Number of workers that we populate our indexer pool with
   */
  nWorkers: number;

  /**
   * Event manager for when we parse different types of files
   */
  onParse = new OnParseEventManager();

  /**
   * Track tokens for each file that we process
   */
  parsedCache = new IDLParsedCache();

  /**
   * Track the workers that own each file
   *
   * If the value is `undefined`, then the file was processed in our thread
   */
  workerIDsByFile: { [key: string]: string | undefined } = {};

  /**
   * Track config file for each folder that has one
   */
  private configByFolder: { [key: string]: IAssemblerOptions<FormatterType> } =
    {};

  /**
   * Track syntax problems by file from what we parse
   */
  private syntaxProblemsByFile: { [key: string]: SyntaxProblems } = {};

  constructor(log: LogManager, nWorkers = NUM_WORKERS, loadCache = true) {
    // force the number of workers to be 0 is we are not the main thread
    if (!IDL_INDEX_OPTIONS.IS_MAIN_THREAD) {
      nWorkers = 0;
    }

    this.log = log;
    this.nWorkers = nWorkers;

    // only print if we have stuff to do
    if (nWorkers > 0) {
      this.log.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Creating parser worker thread pool with ${nWorkers} workers`,
      });
    }

    // reset display names
    ResetGlobalDisplayNames();

    // catalog our global routines
    if (loadCache) {
      LoadGlobal();
      this.globalIndex.trackGlobalTokens(IDL_GLOBAL_TOKENS);
    }

    // initialize workers
    const workers: Worker[] = [];

    // create all of our workers
    for (let i = 0; i < nWorkers; i++) {
      workers.push(
        new Worker(
          GetExtensionPath('dist/apps/vscode/parsing-worker/main.js'),
          {
            resourceLimits: {
              maxOldGenerationSizeMb: NODE_MEMORY_CONFIG.OLD,
              maxYoungGenerationSizeMb: NODE_MEMORY_CONFIG.YOUNG,
            },
          },
        ),
      );
    }

    // create our worker pool
    this.indexerPool = new WorkerIOPool(
      log,
      workers,
      IDL_TRANSLATION.lsp.events.unhandledWorkerMessage,
    ) as ILSPWorkerThreadPool<LSPWorkerThreadMessage>;

    // subscribe to log messages
    if (this.nWorkers > 0) {
      this.indexerPool
        .subscribeToGlobalMessages(LSP_WORKER_THREAD_MESSAGE_LOOKUP.LOG_MANAGER)
        .subscribe((msg) => {
          this.log.log(msg);
        });
    }
  }

  /**
   * Buckets files by file type
   */
  bucketFiles(files: string[]) {
    /** PRO def files */
    const proDefFiles: string[] = [];

    /** PRO files */
    const proFiles: string[] = [];

    /** Config files */
    const configFiles: string[] = [];

    /** Task files */
    const taskFiles: string[] = [];

    /** Notebook files */
    const notebookFiles: string[] = [];

    /** SAVE files */
    const saveFiles: string[] = [];

    // process all files
    for (let i = 0; i < files.length; i++) {
      switch (true) {
        case IDLFileHelper.isPRODef(files[i]):
          proDefFiles.push(files[i]);
          break;
        case IDLFileHelper.isPROCode(files[i]):
          proFiles.push(files[i]);
          break;
        case IDLFileHelper.isConfigFile(files[i]):
          configFiles.push(files[i]);
          break;
        case IDLFileHelper.isTaskFile(files[i]):
          taskFiles.push(files[i]);
          break;
        case IDLFileHelper.isIDLNotebookFile(files[i]):
          notebookFiles.push(files[i]);
          break;
        case IDLFileHelper.isSAVEFile(files[i]):
          saveFiles.push(files[i]);
          break;
        default:
          // do nothing
          break;
      }
    }

    return {
      proDefFiles,
      proFiles,
      saveFiles,
      taskFiles,
      notebookFiles,
      configFiles,
    };
  }

  /**
   * Performs change detection and triggers post-processing of all files
   * that use our affected global tokens
   *
   * If one argument is present, assumed it is just the changed globals. If two, we determine
   * the changed globals for you
   */
  async changeDetection(
    token: CancellationToken,
    changesOrNewGlobals: GlobalTokens,
    oldGlobals?: GlobalTokens,
  ) {
    await ChangeDetection(this, token, changesOrNewGlobals, oldGlobals);
  }

  /**
   * If garbage collection is enabled, clean up
   */
  async cleanUp() {
    if (global.gc) {
      // trigger GC
      global.gc();

      // if threaded, clean up threads and return memory usage
      if (this.isMultiThreaded()) {
        /**
         * Get the IDs for our workers
         */
        const ids = this.indexerPool.getIDs();

        /**
         * Promises tracking parsing in each worker
         */
        const clean: Promise<void>[] = [];

        // submit all work for parsing
        for (let i = 0; i < this.nWorkers; i++) {
          clean.push(
            this.indexerPool.workerio.postAndReceiveMessage(
              ids[i],
              LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP,
              { all: false },
            ).response,
          );
        }

        // wait for all of our responses
        await Promise.all(clean);
      }
    }
  }

  /**
   * Clean up our parsed cache
   */
  async clearParsedCache(all = false) {
    this.parsedCache.cleanup(all);
  }

  /**
   * Destroys our object and cleans up any workers that we have created
   */
  destroy() {
    this.indexerPool.destroy();
    // this.globalIndex.destroy();
    // this.sub.unsubscribe();
  }

  /**
   * Find global tokens with with the specified name
   */
  findMatchingGlobalToken<T extends GlobalTokenType>(type: T, name: string) {
    return this.globalIndex.findMatchingGlobalToken<T>(type, name);
  }

  /**
   * Retrieves auto-complete items given a file and location
   */
  async getAutoComplete(
    file: string,
    code: string | string[],
    position: Position,
    config: IDLExtensionConfig = DEFAULT_IDL_EXTENSION_CONFIG,
    formatting: IAssemblerOptions<FormatterType> = DEFAULT_ASSEMBLER_OPTIONS,
  ): Promise<GetAutoCompleteResponse> {
    if (this.isMultiThreaded()) {
      const recipes = await this.indexerPool.workerio.postAndReceiveMessage(
        this.getWorkerID(file),
        LSP_WORKER_THREAD_MESSAGE_LOOKUP.AUTO_COMPLETE_RECIPE,
        { file, code, position },
      ).response;

      return BuildCompletionItems(this, recipes, config, formatting);
    } else {
      return GetAutoComplete(this, file, code, position, config, formatting);
    }
  }

  /**
   * Returns the formatting and configuration for a specific file
   */
  getConfigForFile(
    file: string,
    defaultConfig: IAssemblerOptions<FormatterType> = DEFAULT_ASSEMBLER_OPTIONS,
  ) {
    /** Get folder name for file */
    const folder = dirname(file);

    // regex splitter to split folder by depth (length is not going to always be right)
    const regex = platform() === 'win32' ? /\\/gim : /\//gim;

    // get all the current folders we have stored
    const folders = Object.keys(this.configByFolder)
      .sort((a, b) => (a.split(regex).length < b.split(regex).length ? -1 : 1))
      .reverse();

    // search folders from longest to shortest path in case we have nested
    // configurations within sub directories
    for (let i = 0; i < folders.length; i++) {
      if (folder.includes(folders[i])) {
        return this.configByFolder[folders[i]];
      }
    }

    // return default assembler options if we dont have any matches above
    return defaultConfig;
  }

  /**
   * Gets strings for a given file
   */
  getFileStrings(file: string) {
    // check if we have the file in our lookup
    if (this.parsedCache.has(file)) {
      const text = this.parsedCache.text(file);
      if (Array.isArray(text)) {
        return text.join('\n');
      }
    }

    // attempt to read from disk
    return readFileSync(file, 'utf-8');
  }

  /**
   * Checks the places that global tokens might live and returns first found
   */
  getGlobalsForFile(file: string): GlobalTokens {
    // get old global tokens
    let globals: GlobalTokens = [];

    switch (true) {
      /**
       * Check if in global index
       */
      case file in this.globalIndex.globalTokensByFile:
        globals = this.globalIndex.globalTokensByFile[file];
        break;

      /**
       * Check if local
       */
      case this.parsedCache.has(file):
        globals = (this.parsedCache.get(file) as IParsed).global;
        break;

      default:
        break;
    }

    return globals;
  }

  /**
   * Return syntax problems from duplicate global tokens
   */
  getGlobalTokenSyntaxProblems() {
    return this.globalIndex.globalSyntaxProblemsByFile;
  }

  /**
   * Retrieves hover help for the specified file at the selected
   * location
   */
  async getHoverHelp(
    file: string,
    code: string | string[],
    position: Position,
    config: IDLExtensionConfig = DEFAULT_IDL_EXTENSION_CONFIG,
  ) {
    /**
     * Get the lookup for our hover help
     */
    const lkp = this.isMultiThreaded()
      ? await this.indexerPool.workerio.postAndReceiveMessage(
          this.getWorkerID(file),
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.GET_HOVER_HELP_LOOKUP,
          { file, code, position, config },
        ).response
      : await GetHoverHelpLookup(this, file, code, position);

    /**
     * Put hover help together and return
     */
    return await GetHoverHelpFromLookup(this, lkp, config);
  }

  /**
   * Gets the ID for a worker that we can send processing to
   */
  getNextWorkerID(): string {
    return this.indexerPool.getIDs()[0];
  }

  /**
   * Gets all files associated with a notebook
   */
  getNotebookFiles(file: string) {
    return Object.keys(this.knownFiles).filter((known) =>
      known.startsWith(file),
    );
  }

  /**
   * Returns the outline of global tokens for the given file.
   *
   * If the tokens don't exist, and we have PRO code, then we will extract
   * tokens prior to showing the outline.
   *
   * There may be some race conditions for tokens/outlines here.
   */
  async getOutline(
    file: string,
    code: string | string[],
    token: CancellationToken,
  ): Promise<DocumentSymbol[]> {
    // if document isnt PRO code, return
    if (
      !(
        IDLFileHelper.isPROCode(file) ||
        IDLFileHelper.isIDLNotebookFile(file) ||
        IDLFileHelper.isPRODef(file)
      )
    ) {
      return [];
    }

    // if we are multi threaded, then
    if (this.isMultiThreaded()) {
      return await this.indexerPool.workerio.postAndReceiveMessage(
        this.getWorkerID(file),
        LSP_WORKER_THREAD_MESSAGE_LOOKUP.GET_OUTLINE,
        { file, code },
      ).response;
    }

    return await GetCodeOutline(this, file, code, token);
  }

  /**
   * Gets a parsed notebook
   */
  async getParsedNotebook(
    file: string,
    notebook: IDLNotebookDocument,
    cancel: CancellationToken,
  ): Promise<IParsedIDLNotebook> {
    return GetParsedNotebook(this, file, notebook, cancel);
  }

  // /**
  //  * Search our global index for the location of a global token
  //  */
  // searchGlobalTokens<T extends GlobalTokenType>(type: T, searchFor: string) {
  //   return this.globalIndex.searchGlobalTokens<T>(type, searchFor);
  // }

  /**
   * Returns the parsed version of a notebook cell
   */
  async getParsedNotebookCell(
    file: string,
    code: string | string[],
    token: CancellationToken,
  ): Promise<IParsed> {
    return GetParsedNotebookCell(this, file, code, token);
  }

  async getParsedProCode(
    file: string,
    code: string | string[],
    token = new CancellationToken(),
    options?: Partial<IIndexProCodeOptions>,
  ) {
    return GetParsedPROCode(this, file, code, token, options);
  }

  /**
   * Gets semantic tokens for a file
   */
  async getSemanticTokens(
    file: string,
    code: string | string[],
    token: CancellationToken,
  ): Promise<GetSemanticTokensResponse> {
    // if we are multi threaded, then
    if (this.isMultiThreaded()) {
      return await this.indexerPool.workerio.postAndReceiveMessage(
        this.getWorkerID(file),
        LSP_WORKER_THREAD_MESSAGE_LOOKUP.GET_SEMANTIC_TOKENS,
        { file, code },
      ).response;
    } else {
      return GetCodeSemanticTokens(this, file, code, token);
    }
  }

  /**
   * Return syntax problems from parsing IDL code, by file
   *
   * If the value in the key is undefined, use the tokensByFile result
   * which means the file is stored locally
   */
  getSyntaxProblems() {
    return this.syntaxProblemsByFile;
  }

  /**
   * Returns the location of where a selected token is located
   */
  async getTokenDef(
    file: string,
    code: string | string[],
    position: Position,
  ): Promise<GetTokenDefResponse> {
    // if we are multi threaded, then
    if (this.isMultiThreaded()) {
      return await this.indexerPool.workerio.postAndReceiveMessage(
        this.getWorkerID(file),
        LSP_WORKER_THREAD_MESSAGE_LOOKUP.GET_TOKEN_DEF,
        { file, code, position },
      ).response;
    } else {
      return GetTokenDefinition(this, file, code, position);
    }
  }

  /**
   * Gets the associated worked ID for a file that we are processing
   *
   * If the file has not been processed by a worker it is assigned an ID
   */
  getWorkerID(file: string): string {
    const useFile = file.split('#')[0];
    if (this.workerIDsByFile[useFile] !== undefined) {
      return this.workerIDsByFile[useFile];
    } else {
      this.workerIDsByFile[useFile] = this.indexerPool.getIDs()[0];
      return this.workerIDsByFile[useFile];
    }
  }

  /**
   * Main entry point to index a new file given the filepath and the content of the file
   *
   * This method internally handles the logic of the type of file we are processing (i.e. task, PRO, idlformat.json)
   */
  async indexFile(
    file: string,
    code?: string,
    options: Partial<IIndexProCodeOptions> = {},
  ) {
    if (!existsSync(file)) {
      await this.removeWorkspaceFiles([file]);
      return;
    }

    // mark as known file
    this.knownFiles[file] = undefined;

    // get code if we dont have it
    if (code === undefined) {
      code = this.getFileStrings(file);
    }

    // index appropriately
    switch (true) {
      case IDLFileHelper.isPROCode(file):
        await GetParsedPROCode(
          this,
          file,
          code,
          new CancellationToken(),
          Object.assign({ postProcess: true }, options),
        );
        break;
      case IDLFileHelper.isTaskFile(file):
        await this.indexTaskFile(file, code);
        break;
      case IDLFileHelper.isPRODef(file):
        await GetParsedPROCode(
          this,
          file,
          code,
          new CancellationToken(),
          Object.assign({ type: 'def' }, options),
        );
        break;
      case IDLFileHelper.isConfigFile(file):
        await this.indexConfigFile(file, code);
        break;
      default:
        break;
    }
  }

  /**
   * Given an array of files, indexes them and internally separates files
   * by their type
   */
  async indexFiles(
    files: string[],
    cb: (file: string) => Promise<string>,
    token: CancellationToken,
  ) {
    // add all files to known
    for (let i = 0; i < files.length; i++) {
      this.knownFiles[files[i]] = undefined;
    }

    /**
     * Bucket files
     */
    const buckets = this.bucketFiles(files);

    /**
     * Update IDL config files
     */
    for (let i = 0; i < buckets.configFiles.length; i++) {
      await this.indexConfigFile(
        buckets.configFiles[i],
        await cb(buckets.configFiles[i]),
      );
    }

    /**
     * Update task files
     */
    for (let i = 0; i < buckets.taskFiles.length; i++) {
      await this.indexTaskFile(
        buckets.taskFiles[i],
        await cb(buckets.taskFiles[i]),
      );
    }

    // process all of our PRO files, one at a time and perform post processing and
    // change detection
    // this is not optimized, but works and the number of files here
    // should be small, so this should be pretty fast
    for (let i = 0; i < buckets.proFiles.length; i++) {
      await GetParsedPROCode(
        this,
        buckets.proFiles[i],
        await cb(buckets.proFiles[i]),
        token,
        {
          postProcess: true,
        },
      );

      // remove file from memory cache
      this.parsedCache.remove(buckets.proFiles[i]);
    }

    // process all of our PRO files def files
    for (let i = 0; i < buckets.proDefFiles.length; i++) {
      await GetParsedPROCode(
        this,
        buckets.proDefFiles[i],
        await cb(buckets.proDefFiles[i]),
        token,
        {
          type: 'def',
        },
      );

      // remove file from memory cache
      this.parsedCache.remove(buckets.proDefFiles[i]);
    }
  }

  /**
   * Indexes an IDL notebook file
   */
  async indexIDLNotebook(
    file: string,
    notebook: IDLNotebookDocument,
    token: CancellationToken,
  ): Promise<IParsedIDLNotebook> {
    // remove notebook
    await this.removeNotebook(file);

    // track as known file
    this.knownFiles[file] = undefined;
    this.fileTypes['idl-notebook'].add(file);

    /**
     * Track parsed code by cell
     */
    const byCell: IParsedIDLNotebook = {};

    // process each cell
    for (let i = 0; i < notebook.cells.length; i++) {
      // check for cancellation
      token.throwIfCancelled();

      /** Get notebook cell */
      const cell = notebook.cells[i];

      // make file for our cell
      const cellFSPath = `${file}#${i}`;

      // skip if no cells
      if (cell.kind !== NotebookCellKind.Code) {
        byCell[cellFSPath] = undefined;
        continue;
      }

      // process the cell
      byCell[cellFSPath] = Parser(cell.text, token, {
        type: 'notebook',
      });

      // track global tokens
      this.globalIndex.trackGlobalTokens(byCell[cellFSPath].global, cellFSPath);
    }

    /**
     * Get files for cells that we actually processed
     */
    const files = Object.keys(byCell);

    // share variable usage
    for (let i = 0; i < files.length; i++) {
      // check for cancellation
      token.throwIfCancelled();

      if (byCell[files[i]] === undefined) {
        continue;
      }

      PopulateNotebookVariables(files[i], byCell, true);
    }

    // process each file
    for (let i = 0; i < files.length; i++) {
      // check for cancellation
      token.throwIfCancelled();

      if (byCell[files[i]] === undefined) {
        continue;
      }

      // inherit data types from cells above us
      if (i > 0) {
        PopulateNotebookVariables(files[i], byCell, false);
      }

      // post process cell
      await this.postProcessProFile(
        files[i],
        byCell[files[i]] as IParsed,
        token,
        [],
        false,
      );

      // update stored token
      this.parsedCache.add(files[i], byCell[files[i]] as IParsed);
    }

    return byCell;
  }

  /**
   * Index code for a potential pseudo file (one that might be unsaved or we have unsaved edits)
   */
  async indexProCode(
    file: string,
    code: string | string[],
    token: CancellationToken,
    inOptions: Partial<IIndexProCodeOptions> = {},
  ): Promise<IParsed | undefined> {
    // try {
    /**
     * Get parsing options
     */
    const options = Object.assign(
      copy(DEFAULT_INDEX_PRO_CODE_OPTIONS),
      inOptions,
    );

    // get old global tokens
    const oldGlobals = copy(this.getGlobalsForFile(file));

    // track as known file
    this.knownFiles[file] = undefined;

    // track file by type in our maps
    switch (true) {
      // do nothing since this might be a cell
      case options.type === 'notebook' || IDLFileHelper.isIDLNotebookFile(file):
        options.type = 'notebook';
        break;

      // check for pro definition file
      case options.type === 'def' || IDLFileHelper.isPRODef(file):
        this.fileTypes['pro-def'].add(file);

        // change default parse options
        options.full = false;
        options.postProcess = false;
        break;

      default:
        this.fileTypes['pro'].add(file);
        break;
    }

    /** Init value of parsed */
    const parsed = Parser(code, token, options);
    this.workerIDsByFile[file] = undefined;

    // add to our global index - do this before we post-process
    await this.saveGlobalTokens(parsed.global, file, parsed.disabledProblems);

    // determine how to process
    switch (true) {
      case !options.full:
        // do nothing if not full parse
        break;
      case options.postProcess:
        await this.postProcessProFile(
          file,
          parsed,
          token,
          oldGlobals,
          options.changeDetection,
        );
        break;
      default:
        break;
    }

    // if we dont post process, save our global tokens (auto happens in post process)
    this.trackSyntaxProblemsForFile(file, GetSyntaxProblems(parsed));

    // save tokens for our file
    if (!inOptions.noCache) {
      this.parsedCache.add(file, parsed);
    }

    // return our tokens
    return parsed;
    // } catch (err) {
    //   this.log.log({
    //     log: IDL_LSP_LOG,
    //     type: 'error',
    //     content: [`${IDL_TRANSLATION.lsp.index.failedParse}: "${file}"`, err],
    //     alert: `${IDL_TRANSLATION.lsp.index.failedParse}: "${file}"`,
    //     alertMeta: {
    //       file,
    //     },
    //   });
    //   return undefined;
    // }
  }

  /**
   * Indexes one or more files and cleans up as we go
   *
   * Intended for use in our worker threads. If in parent thread,
   * use `indexWorkspaceFiles` instead
   *
   * This method returns the missing files that we were asked to post-process, but dont exist
   */
  async indexProFiles(
    files: string[],
    token: CancellationToken,
    postProcess = true,
  ): Promise<string[]> {
    /** Track any missing files */
    const missingFiles: string[] = [];

    // process each file
    for (let i = 0; i < files.length; i++) {
      // check if we dont actually have pro code
      if (!IDLFileHelper.isPROCode(files[i])) {
        continue;
      }

      if (global.gc) {
        if (i % IDL_INDEX_OPTIONS.GC_FREQUENCY === 0) {
          global.gc();
        }
      }

      // parse (or wait for it to finish if pending)
      try {
        await GetParsedPROCode(
          this,
          files[i],
          this.getFileStrings(files[i]),
          token,
          {
            postProcess,
          },
        );
      } catch (err) {
        // check if we have a "false" error because a file was deleted
        if (!existsSync(files[i]) && !files[i].includes('#')) {
          missingFiles.push(files[i]);
          this.log.log({
            log: IDL_WORKER_THREAD_CONSOLE,
            type: 'warn',
            content: [
              `File was deleted, but we were not alerted before indexing files`,
              files[i],
            ],
          });
        } else {
          this.log.log({
            log: IDL_WORKER_THREAD_CONSOLE,
            type: 'error',
            content: [
              `Error while indexing files (likely from worker thread):`,
              err,
            ],
            alert: IDL_TRANSLATION.lsp.index.failedParse,
          });
        }
      }
    }

    return missingFiles;
  }

  /**
   * Adds one or more workspace folders to the index
   */
  async indexWorkspaceFiles(
    files: string[],
    folder: IFolderRecursion | string | string[],
    full = true,
  ): Promise<void> {
    /**
     * Get start time
     */
    const t0 = performance.now();

    // track files that we found
    this.trackFiles(files);

    /**
     * Bucket them into separate groups
     */
    const buckets = this.bucketFiles(files);

    // create a cancellation token
    const token = new CancellationToken();

    // save discovery time
    this.lastWorkspaceIndexStats.timeSearch = Math.floor(
      performance.now() - t0,
    );

    // track stats
    this.lastWorkspaceIndexStats.nConfig = buckets.configFiles.length;
    this.lastWorkspaceIndexStats.nNotebook = buckets.notebookFiles.length;
    this.lastWorkspaceIndexStats.nPro = buckets.proFiles.length;
    this.lastWorkspaceIndexStats.nSave = buckets.saveFiles.length;
    this.lastWorkspaceIndexStats.nTask = buckets.taskFiles.length;

    // index config files
    await this.indexWorkspaceConfigFiles(buckets.configFiles, folder);

    // index task files
    await this.indexWorkspaceTaskFiles(buckets.taskFiles);

    // track SAVE files, do nothing for now
    await this.indexSAVEFiles(buckets.saveFiles);

    // track notebook files
    await this.indexNotebookFiles(buckets.notebookFiles);

    // index definition files
    await this.indexWorkspaceProFiles(buckets.proDefFiles, token, false);

    // do the indexing
    await this.indexWorkspaceProFiles(buckets.proFiles, token, full);

    // save total time
    this.lastWorkspaceIndexStats.timeTotal = Math.floor(performance.now() - t0);
  }

  /**
   * Returns a true/false flag if we are using worker threads for our indexing work.
   *
   * If the answer is false, then we do the work in this thread
   */
  isMultiThreaded() {
    return this.nWorkers > 0;
  }

  /**
   * Using our extension config, applies filtering for which global tokens
   * we can load.
   *
   * ONLY USE THIS IF NOT LOADING FROM CACHE IN INIT
   */
  loadGlobalTokens(config: IDLExtensionConfig) {
    const okToLoad: Partial<Record<GlobalTokenSource, boolean>> = {};
    okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.USER] = true;
    okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.INTERNAL] = true;

    /**
     * @TODO make a preference
     */
    okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.ENVI_FA] = true;
    okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.ENVI_SE] = true;

    // load from our preferences
    if (!config.developer.IDL) {
      okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.IDL] = true;
    }
    if (!config.developer.ENVI) {
      okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.ENVI] = true;
    }
    if (!config.developer.ENVIDeepLearning) {
      okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.ENVI_DL] = true;
    }
    if (!config.developer.ENVIMachineLearning) {
      okToLoad[GLOBAL_TOKEN_SOURCE_LOOKUP.ENVI_ML] = true;
    }

    // load tokens using our filter
    LoadGlobal(okToLoad);

    // reset the global display names that we have loaded
    ResetGlobalDisplayNames();

    // load global tokens, with a filter applied
    this.globalIndex.trackGlobalTokens(IDL_GLOBAL_TOKENS);

    // send messages to all of our worker children if we have them
    if (this.nWorkers > 0) {
      this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.LOAD_GLOBAL, {
        config,
      });
    }
  }

  /**
   *  Parses an IDL notebook using a worker thread
   *
   * The notebook parsing response just includes information that should be synced
   * amongst threads
   */
  async parseAndTrackNotebook(
    file: string,
    notebook: IDLNotebookDocument,
  ): Promise<void> {
    // only runs in main thread because we are special
    if (!this.isMultiThreaded()) {
      return;
    }

    // track as known file
    this.knownFiles[file] = undefined;
    this.fileTypes['idl-notebook'].add(file);

    /** Remove global tokens for cells */
    const cellUris = this.getNotebookFiles(file);

    /**
     * Get the IDs for our workers
     */
    const ids = this.indexerPool.getIDs();

    /**
     * Get ID of our worker
     */
    const id = this.getWorkerID(file);

    // parse our notebook
    const resp = await WorkerParseNotebook(this, file, notebook);

    /**
     * Make sure we have all previous cells accounted for
     *
     * This handles cases where we deleted files and no longer have globals for it
     */
    for (let i = 0; i < cellUris.length; i++) {
      if (!(cellUris[i] in resp.globals)) {
        resp.globals[cellUris[i]] = [];
      }
    }

    // track cells as known files so we can clean up correctly next time
    this.trackFiles(Object.keys(resp.globals));

    /**
     * Messages for global token synchronization
     */
    const synchronize: Promise<LoadGlobalResponse>[] = [];

    // send message to all other workers
    for (let j = 0; j < this.nWorkers; j++) {
      // skip if self
      if (ids[j] === id) {
        continue;
      }

      // sync to others
      synchronize.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[j],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.TRACK_GLOBAL,
          resp.globals,
        ).response,
      );
    }

    // track globals
    const files = Object.keys(resp.globals);
    for (let i = 0; i < files.length; i++) {
      this.globalIndex.trackGlobalTokens(resp.globals[files[i]], files[i]);
      this.trackSyntaxProblemsForFile(files[i], resp.problems[files[i]] || []);
    }

    // wait until synced
    await Promise.all(synchronize);
  }

  /**
   * Post-process a single file
   *
   * If this fails, it reports it's own errors
   *
   * Change detection should only ever happen AFTER a workspace has
   * been indexed
   */
  async postProcessProFile(
    file: string,
    parsed: IParsed,
    token: CancellationToken,
    oldGlobals: GlobalTokens,
    changeDetection = false,
  ): Promise<boolean> {
    try {
      // convert pros to vars
      if (parsed.type === 'notebook') {
        ResolveNotebookVariablesFromProcedures(parsed);
      }

      // perform additional post processing
      const changed = PostProcessParsed(this, file, parsed, token);

      // check if we need to do change detection
      if (changeDetection) {
        await this.changeDetection(token, parsed.global, oldGlobals);
      }

      return changed;
    } catch (err) {
      this.log.log({
        log: IDL_LSP_LOG,
        type: 'error',
        content: [
          `${IDL_TRANSLATION.lsp.index.failedPostProcess}: "${file}"`,
          err,
        ],
        alert: `${IDL_TRANSLATION.lsp.index.failedPostProcess}: "${file}"`,
        alertMeta: {
          file,
        },
      });
    }

    return false;
  }

  /**
   * Post-process one or more files
   *
   * Intended for use in our worker threads. If in parent thread,
   * use `indexWorkspaceFiles` instead
   *
   * This method returns the missing files that we were asked to post-process, but dont exist
   */
  async postProcessProFiles(
    files: string[],
    token: CancellationToken,
    changeDetection = false,
  ) {
    /** Track any files that are missing and should no longer be tracked */
    const missing: string[] = [];

    /** Track changed global tokens */
    const globals: { [key: string]: GlobalTokens } = {};

    // process each file
    for (let i = 0; i < files.length; i++) {
      if (global.gc) {
        if (i % IDL_INDEX_OPTIONS.GC_FREQUENCY === 0) {
          global.gc();
        }
      }

      // skip if we dont have a file
      if (!this.parsedCache.has(files[i])) {
        continue;
      }

      try {
        /** Get file from cache */
        const parsed = this.parsedCache.get(files[i]) as IParsed;

        /** Post-process and check for global changes */
        const didChange = await this.postProcessProFile(
          files[i],
          parsed,
          token,
          [],
          changeDetection,
        );

        // if changes, then save them
        if (didChange) {
          globals[files[i]] = parsed.global;
        }
      } catch (err) {
        // check if we have a "false" error because a file was deleted
        if (!existsSync(files[i]) && !files[i].includes('#')) {
          missing.push(files[i]);
          this.log.log({
            log: IDL_WORKER_THREAD_CONSOLE,
            type: 'warn',
            content: [
              `File was deleted, but we were not alerted before post-processing files`,
              files[i],
            ],
          });
        } else {
          this.log.log({
            log: IDL_WORKER_THREAD_CONSOLE,
            type: 'error',
            content: [
              `Error while post processing files (likely from worker thread):`,
              err,
            ],
            alert: IDL_TRANSLATION.lsp.index.failedPostProcess,
          });
        }
      }
    }

    return { missing, globals };
  }

  /**
   * Index code for a potential pseudo file (one that might be unsaved or we have unsaved edits)
   */
  /**
   * Removes a config file from the index.
   *
   * Handles precedence between "idlformat.json" and the legacy "idl.json" that
   * share the same folder.
   */
  async removeConfigFile(file: string) {
    const folder = dirname(file);
    const name = basename(file).toLowerCase();

    switch (true) {
      // legacy file removed, but we still have the current one that takes precedence
      case name === IDL_FORMAT_LEGACY_URI &&
        existsSync(join(folder, IDL_FORMAT_URI)):
        break;

      // current file removed, fall back to the legacy file if it exists
      case name === IDL_FORMAT_URI &&
        existsSync(join(folder, IDL_FORMAT_LEGACY_URI)):
        delete this.configByFolder[folder];
        await this.indexConfigFile(join(folder, IDL_FORMAT_LEGACY_URI));
        break;

      default:
        delete this.configByFolder[folder];
        break;
    }
  }

  /**
   * Removes a file from the search index
   */
  async removeFile(file: string, changeDetection = false) {
    // clean up syntax problems
    this.removeSyntaxProblemsByFile(file);

    // remove globals
    const global = this.globalIndex.removeTokensForFile(file);

    // remove file from lookups
    this.parsedCache.remove(file);
    delete this.knownFiles[file];

    // track file as changed to remove syntax problems
    this.changedFiles[file] = true;

    // check if we should do change detection because it has been removed
    if (changeDetection) {
      await this.changeDetection(new CancellationToken(), [], global);
    }

    // return removed globals
    return global;
  }

  /**
   * Removes a notebook from our index
   */
  async removeNotebook(file: string) {
    const cellFiles = this.getNotebookFiles(file);
    await this.removeWorkspaceFiles(cellFiles, false);
  }

  /**
   * Given an array of files, removes files from our index and manages
   * our threads
   *
   * changeDetection is only honored if we are single-threaded and is always applied if multi-threaded
   */
  async removeWorkspaceFiles(files: string[], changeDetection = false) {
    // return if not files to remove
    if (files.length === 0) {
      return;
    }

    // process in this thread if we don't have any workers
    if (!this.isMultiThreaded()) {
      // remove all files
      await this.removeFiles(files, changeDetection);
      return;
    }

    /**
     * Get the IDs for our workers
     */
    const ids = this.indexerPool.getIDs();

    /**
     * Promises tracking parsing in each worker
     */
    const remove: Promise<RemoveFilesResponse>[] = [];

    // submit all work for parsing
    for (let i = 0; i < this.nWorkers; i++) {
      remove.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[i],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.REMOVE_FILES,
          {
            files,
          },
        ).response,
      );
    }

    if (global.gc) {
      global.gc();
    }

    // before we wait, clean up this process
    for (let i = 0; i < files.length; i++) {
      await this.removeFile(files[i]);
    }

    /**
     * Wait for parsing promises to finish
     */
    await Promise.all(remove);

    /** Track any missing files */
    let missing: string[] = [];

    // save syntax problems for our file
    for (let i = 0; i < remove.length; i++) {
      // get response
      const res = await remove[i];

      // check if we have any other missing files while we were removing files
      missing = missing.concat(res.missing);

      // track syntax problems
      const keys = Object.keys(res.problems);
      for (let z = 0; z < keys.length; z++) {
        this.trackSyntaxProblemsForFile(keys[z], res.problems[keys[z]]);
      }
    }

    // check if we need to recurse
    if (missing.length > 0) {
      await this.removeWorkspaceFiles(missing, changeDetection);
    }
  }

  /**
   * Given an include token, we attempt to resolve which file that we know
   * matches the include file.
   *
   * If no file is found, returns a null string.
   */
  resolveInclude(token: TreeToken<IncludeToken>) {
    /**
     * Get the include file we need to find
     */
    let match = GetIncludeFile(token);

    // make sure it ends with ".pro"
    if (!match.endsWith('.pro')) {
      match += '.pro';
    }

    /**
     * Get all files we have
     */
    const files = Object.keys(this.knownFiles);

    /** Init variable for our found file */
    let foundFile = '';

    // track down our include
    for (let i = 0; i < files.length; i++) {
      // skip if not PRO file
      if (!IDLFileHelper.isPROCode(files[i])) {
        continue;
      }

      if (basename(files[i]).toLowerCase() === match) {
        foundFile = files[i];
      }
    }

    return foundFile;
  }

  /**
   * Indexes global symbols
   */
  async saveGlobalTokens(
    global: GlobalTokens,
    file: string,
    disabled: IDisabledProblems,
    sync = true,
  ) {
    this.globalIndex.trackGlobalTokens(global, file, disabled);
    if (sync) {
      await this.syncGlobal(file, global);
    }
  }

  /**
   * Updates the logger that we use
   */
  setLog(newLog: LogManager) {
    this.log = newLog;
    this.indexerPool.setLog(newLog);
  }

  /**
   * Tracks the files we have open
   */
  trackFiles(files: string[]) {
    for (let i = 0; i < files.length; i++) {
      this.knownFiles[files[i]] = undefined;
    }
  }

  /**
   * Tracks syntax problems for a file.
   *
   * Internally, marks a file as "changed" which indicates that we need to
   * send syntax problems for it the next time we sync problems.
   */
  trackSyntaxProblemsForFile(file: string, problems: SyntaxProblems) {
    /**
     * If we are already tracking our file, see if the problem have changed
     * before we track it
     */
    if (file in this.syntaxProblemsByFile) {
      if (deepEqual(problems, this.syntaxProblemsByFile[file])) {
        return;
      }
    }
    this.changedFiles[file] = true;
    this.syntaxProblemsByFile[file] = problems || [];
  }

  /**
   * Index config file
   */
  private async indexConfigFile(file: string, content?: string) {
    /**
     * We wrap in a try-catch block because we will have code failures if
     * a config file is invalid. This is not a true error though, but it
     * does get reported to the user vis messages to VSCode
     */
    try {
      this.fileTypes['idl-format'].add(file);
      this.knownFiles[file] = undefined;

      // legacy files are ignored when the current config file is also present
      if (
        basename(file).toLowerCase() === IDL_FORMAT_LEGACY_URI &&
        existsSync(join(dirname(file), IDL_FORMAT_URI))
      ) {
        return;
      }

      // deprecation notice for the legacy name
      if (IDLFileHelper.isLegacyConfigFile(file)) {
        this.log.log({
          log: IDL_LSP_LOG,
          type: 'warn',
          content: [
            `"${IDL_FORMAT_LEGACY_URI}" is deprecated, rename to "${IDL_FORMAT_URI}": "${file}"`,
          ],
        });
      }

      this.configByFolder[dirname(file)] = await LoadConfig(file, content);
    } catch (err) {
      this.log.log({
        log: IDL_LSP_LOG,
        type: 'error',
        content: [`${IDL_TRANSLATION.lsp.config.failedParse}: "${file}"`, err],
        // alert: `${IDL_TRANSLATION.lsp.config.failedParse}: "${file}"`,
        // alertMeta: {
        //   file,
        // },
      });
    }
  }

  /**
   * Index  config files
   */
  private async indexConfigFiles(files: string[]) {
    // process all of our config files
    for (let i = 0; i < files.length; i++) {
      await this.indexConfigFile(files[i]);
    }

    // send to threads
    if (this.isMultiThreaded()) {
      this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.ALL_FILES, {
        files,
      });
    }
  }

  /**
   * PLACEHOLDER
   *
   * Normalized pattern for indexing notebook files files, but we dont do that right now
   */
  private async indexNotebookFiles(files: string[]) {
    const t0 = performance.now();
    for (let i = 0; i < files.length; i++) {
      this.fileTypes['idl-notebook'].add(files[i]);
    }
    this.lastWorkspaceIndexStats.timeNotebook = Math.floor(
      performance.now() - t0,
    );
  }

  /**
   * PLACEHOLDER
   *
   * Normalized pattern for indexing SAVE files, but we dont do that right now
   */
  private async indexSAVEFiles(files: string[]) {
    const t0 = performance.now();
    for (let i = 0; i < files.length; i++) {
      this.fileTypes['save'].add(files[i]);
    }
    this.lastWorkspaceIndexStats.timeSave = Math.floor(performance.now() - t0);
  }

  /**
   * Index task file
   */
  private async indexTaskFile(
    file: string,
    content?: string,
    sync = true,
  ): Promise<GlobalTokens> {
    /**
     * Wrap parsing in try catch since we will eventually have task file errors
     */
    try {
      // load our task
      const task = await LoadTask(file, content);

      // convert to global tokens
      const global = TaskToGlobalToken(task);

      // save the file type
      if (global.function.name.startsWith('envi')) {
        this.fileTypes['envi-task'].add(file);
        this.onParse.emit('envi-task', {
          type: 'envi-task',
          globals: global,
          uri: file,
        });
      } else {
        this.fileTypes['idl-task'].add(file);
        this.onParse.emit('idl-task', {
          type: 'idl-task',
          globals: global,
          uri: file,
        });
      }

      // track and sync if needed
      this.saveGlobalTokens(
        [global.function, global.structure],
        file,
        DEFAULT_DISABLED_PROBLEMS,
        sync,
      );

      // track as known file
      this.knownFiles[file] = undefined;

      // return global token
      return [global.function, global.structure];
    } catch (err) {
      this.log.log({
        log: IDL_LSP_LOG,
        type: 'warn',
        content: [
          `${IDL_TRANSLATION.tasks.parsing.errors.failedParse}: "${file}"`,
          err,
        ],
        //   /**
        //    * Silently error for now, JSON errors should appear if they open the file
        //    */
        //   // alert: `${IDL_TRANSLATION.tasks.parsing.errors.failedParse}: "${file}"`,
        //   // alertMeta: {
        //   //   file,
        //   // },
      });
      /**
       * Silently ignore errors as we could have many while
       * people are editing or changing task files
       */
      return [];
    }
  }

  /**
   * Index more than one task file
   */
  private async indexTaskFiles(files: string[]) {
    /**
     * track global by file
     */
    const byFile: { [key: string]: GlobalTokens } = {};

    // process each task file
    for (let i = 0; i < files.length; i++) {
      byFile[files[i]] = await this.indexTaskFile(files[i], undefined, false);
    }

    // send to threads
    if (this.isMultiThreaded()) {
      this.indexerPool.postToAll(
        LSP_WORKER_THREAD_MESSAGE_LOOKUP.TRACK_GLOBAL,
        byFile,
      );
    }
  }

  /**
   * Index workspace configuration files and checks that the folders
   * we index have idlformat.json files and, if not, sends a message to our
   * extension client.
   */
  private async indexWorkspaceConfigFiles(
    files: string[],
    folder: IFolderRecursion | string | string[],
  ) {
    // index and track time
    const t0 = performance.now();
    await this.indexConfigFiles(files);
    this.lastWorkspaceIndexStats.timeConfig = Math.floor(
      performance.now() - t0,
    );

    /**
     * Check and see if we have folders that we need to alert the user
     * as missing a config file
     */

    // init folders
    let checkThese: string[] = [];

    // handle our input type
    switch (true) {
      case typeof folder === 'string':
        checkThese.push(folder as string);
        break;
      case Array.isArray(folder):
        checkThese = folder as string[];
        break;
      default:
        checkThese = Object.keys(folder as IFolderRecursion);
        break;
    }

    // check for a config file
    for (let i = 0; i < checkThese.length; i++) {
      // if (!existsSync(join(checkThese[i], IDL_FORMAT_URI))) {
      //   this.log.log({
      //     log: IDL_LSP_LOG,
      //     type: 'info',
      //     // dont actually log, just need the alert for the user
      //     content: [],
      //     // message is set with translations at the client,where we craft a UI to ask
      //     alert: `No "idl.json" file found in folder "${checkThese[i]}", initialize?`,
      //     alertMeta: {
      //       initConfig: {
      //         folder: checkThese[i],
      //       },
      //     },
      //   });
      // }
    }
  }

  /**
   * Given an array of files, quickly parses (not full parse) all of the files
   * we have to extract global tokens and syntax problems from parsing.
   *
   * Only for multi-threaded startups
   */
  private async indexWorkspaceProFiles(
    files: string[],
    token: CancellationToken,
    full: boolean,
  ): Promise<void> {
    // process in this thread if we don't have any workers
    if (!this.isMultiThreaded()) {
      // index them
      const missing1 = await this.indexProFiles(files, token, false);

      // post-process all of our files
      const postProcessed = await this.postProcessProFiles(files, token);

      // remove missing files if we have them
      const allMissing = missing1.concat(postProcessed.missing);
      if (allMissing.length > 0) {
        this.removeWorkspaceFiles(allMissing);
      }

      // return the files we processed
      return;
    }

    // send to threads
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.ALL_FILES, {
      files,
    });
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});

    // track that we have PRO files
    if (files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        this.fileTypes['pro'].add(files[i]);
      }
    }

    this.log.log({
      log: IDL_LSP_LOG,
      type: 'info',
      content: [
        `Attempting to index ${files.length} PRO file(s) with ${
          full ? 'full' : 'fast'
        } parse`,
      ],
    });

    /**
     * Split files into equal file sized buckets as best we can so that we
     * can evenly distribute work.
     *
     * Fi this is overkill, we can reduce later, but since we are optimizing
     * then may as well do everything we can do improve performance.
     */
    const buckets = SplitFiles(files, this.nWorkers);

    // check how we parse
    if (full) {
      return await this.indexWorkspaceProFilesFully(files, buckets);
    } else {
      return await this.indexWorkspaceProFilesFast(files, buckets);
    }
  }

  /**
   * Given an array of files, quickly parses (not full parse) all of the files
   * we have to extract global tokens and syntax problems from parsing.
   *
   * Only for multi-threaded startups
   */
  private async indexWorkspaceProFilesFast(
    files: string[],
    buckets: string[][],
  ): Promise<void> {
    // return if not multi threaded
    if (!this.isMultiThreaded()) {
      return;
    }

    /**
     * Track the number of lines of code
     */
    let lines = 0;

    /** Get start time */
    const t0 = performance.now();

    /**
     * Get the IDs for our workers
     */
    const ids = this.indexerPool.getIDs();

    /**
     * Set IDs of files. do this afterwards so we can do something while we wait.
     */
    for (let i = 0; i < this.nWorkers; i++) {
      for (let j = 0; j < buckets[i].length; j++) {
        this.workerIDsByFile[buckets[i][j]] = ids[i];
      }
    }

    /**
     * Promises tracking parsing in each worker
     */
    const parsing: Promise<ParseFilesFastResponse>[] = [];

    // submit all work for parsing
    for (let i = 0; i < this.nWorkers; i++) {
      parsing.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[i],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.PARSE_FILES_FAST,
          {
            files: buckets[i],
          },
        ).response,
      );
    }

    if (global.gc) {
      global.gc();
    }

    /**
     * Wait for parsing promises to finish
     */
    await Promise.all(parsing);

    // send message to clean up
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});

    /**
     * Messages for global token synchronization
     */
    const synchronize: Promise<LoadGlobalResponse>[] = [];

    /**
     * track any missing files
     */
    let missingFiles: string[] = [];

    /**
     * Sync global tokens to other workers
     */
    for (let i = 0; i < this.nWorkers; i++) {
      // unpack response
      const res = await parsing[i];

      // update any files that were missing
      missingFiles = missingFiles.concat(res.missing);

      // update lines of code
      lines += res.lines;

      // get files we parsed from our globals
      const iFiles = Object.keys(res.globals);
      for (let j = 0; j < iFiles.length; j++) {
        // track global tokens
        this.globalIndex.trackGlobalTokens(res.globals[iFiles[j]], iFiles[j]);

        // track syntax problems from parsing
        this.trackSyntaxProblemsForFile(iFiles[j], res.problems[iFiles[j]]);
      }

      // send message to all other workers
      for (let j = 0; j < this.nWorkers; j++) {
        // skip ourself
        if (j === i) {
          continue;
        }
        synchronize.push(
          this.indexerPool.workerio.postAndReceiveMessage(
            ids[j],
            LSP_WORKER_THREAD_MESSAGE_LOOKUP.TRACK_GLOBAL,
            res.globals,
          ).response,
        );
      }
    }

    if (global.gc) {
      global.gc();
    }

    // wait for all the sync messages to be processed
    await Promise.all(synchronize);

    // send message to clean up
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});

    // save stats
    this.lastWorkspaceIndexStats.timePro = Math.floor(performance.now() - t0);
    this.lastWorkspaceIndexStats.linesPro = lines;

    /**
     * Check if we had any files that were deleted while we were trying to process
     */
    if (missingFiles.length > 0) {
      await this.removeWorkspaceFiles(missingFiles, false);
    }
  }

  /**
   * Given an array of files, indexes them and handles the
   * parallel and post-processing logic for us.
   */
  private async indexWorkspaceProFilesFully(
    files: string[],
    buckets: string[][],
  ): Promise<void> {
    // return if not multi threaded
    if (!this.isMultiThreaded()) {
      return;
    }

    /**
     * Track the number of lines of code
     */
    let lines = 0;

    /** Get start time */
    const t0 = performance.now();

    /**
     * Get the IDs for our workers
     */
    const ids = this.indexerPool.getIDs();

    /**
     * Set IDs of files. do this afterwards so we can do something while we wait.
     */
    for (let i = 0; i < this.nWorkers; i++) {
      for (let j = 0; j < buckets[i].length; j++) {
        this.workerIDsByFile[buckets[i][j]] = ids[i];
      }
    }

    /**
     * Promises tracking parsing in each worker
     */
    const parsing: Promise<ParseFilesResponse>[] = [];

    // submit all work for parsing
    for (let i = 0; i < this.nWorkers; i++) {
      parsing.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[i],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.PARSE_FILES,
          {
            files: buckets[i],
          },
        ).response,
      );
    }

    /**
     * Wait for parsing promises to finish
     */
    await Promise.all(parsing);

    // send message to clean up
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});

    /**
     * Messages for global token synchronization
     */
    const synchronize: Promise<LoadGlobalResponse>[] = [];

    /**
     * track any missing files
     */
    let missingFiles: string[] = [];

    /**
     * Track first globals
     */
    const firstGlobals: { [key: string]: GlobalTokens } = {};

    /**
     * Track disabled problems
     */
    const disabled: { [key: string]: IDisabledProblems } = {};

    /**
     * Sync global tokens to other workers
     */
    for (let i = 0; i < this.nWorkers; i++) {
      // unpack response
      const res = await parsing[i];

      // update lines of code
      lines += res.lines;

      // update any files that were missing
      missingFiles = missingFiles.concat(res.missing);

      // track all global tokens
      Object.assign(firstGlobals, res.globals);

      // track disabled problems
      Object.assign(disabled, res.disabledProblems);
    }

    /**
     * Get all files we parsed
     */
    const iFiles = Object.keys(firstGlobals);

    // save all global tokens in main index
    for (let j = 0; j < iFiles.length; j++) {
      this.globalIndex.trackGlobalTokens(
        firstGlobals[iFiles[j]],
        iFiles[j],
        disabled[iFiles[j]],
      );
    }

    /**
     * Send globals to all workers
     *
     * Each worker ignores files that it manages itself
     */
    for (let j = 0; j < this.nWorkers; j++) {
      synchronize.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[j],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.TRACK_GLOBAL,
          firstGlobals,
        ).response,
      );
    }

    // clean up
    if (global.gc) {
      global.gc();
    }

    // wait for all the sync messages to be processed
    await Promise.all(synchronize);

    /**
     * Post-processing promises
     */
    const postProcessing: Promise<PostProcessFilesResponse>[] = [];

    // submit all work for post-processing
    for (let i = 0; i < this.nWorkers; i++) {
      // track promise
      postProcessing.push(
        this.indexerPool.workerio.postAndReceiveMessage(
          ids[i],
          LSP_WORKER_THREAD_MESSAGE_LOOKUP.POST_PROCESS_FILES,
          {
            /**
             * Send nothing and post-process all files in the thread
             */
            // files: buckets[i]
          },
        ).response,
      );
    }

    if (global.gc) {
      global.gc();
    }

    /**
     * Wait for post processing to finish
     */
    await Promise.all(postProcessing);

    // send message to clean up
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});

    /**
     * Process our results
     */
    const changes = await ProcessChangeDetectionResults(this, postProcessing);

    /**
     * If we have changes, then run change detection
     */
    if (changes.changedGlobals.length > 0) {
      // print log
      this.log.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: [
          `Running change detection with ${changes.changedGlobals.length} global(s) updated after type detection`,
        ],
      });

      // change!
      await this.changeDetection(
        new CancellationToken(),
        changes.changedGlobals,
      );
    }

    // save stats
    this.lastWorkspaceIndexStats.timePro = Math.floor(performance.now() - t0);
    this.lastWorkspaceIndexStats.linesPro = lines;

    // send message to clean up
    this.indexerPool.postToAll(LSP_WORKER_THREAD_MESSAGE_LOOKUP.CLEAN_UP, {});
  }

  /**
   * Index task files within our workspace to create global tokens
   *
   * No validation at this point
   */
  private async indexWorkspaceTaskFiles(files: string[]) {
    const t0 = performance.now();
    await this.indexTaskFiles(files);
    this.lastWorkspaceIndexStats.timeTask = Math.floor(performance.now() - t0);
  }

  /**
   * Removes many files from the index
   */
  private async removeFiles(files: string[], changeDetection = false) {
    for (let i = 0; i < files.length; i++) {
      await this.removeFile(files[i], changeDetection);
    }
  }

  /**
   * Before adding new syntax problems for a file, remove the ones that
   * we currently have in case they were fixed or there are different ones
   */
  private removeSyntaxProblemsByFile(file: string) {
    delete this.syntaxProblemsByFile[file];
  }

  /**
   * Sync global tokens with all other
   */
  private async syncGlobal(file: string, globals: GlobalTokens) {
    if (this.isMultiThreaded()) {
      // make our payload
      const msg: TrackGlobalTokensPayload = {};
      msg[file] = globals;

      /** Worker ID associated with file */
      const id = this.getWorkerID(file);

      /** Get all ids to send to */
      const ids = this.indexerPool.getIDs();

      // track promises to process request
      const proms: Promise<TrackGlobalTokensResponse>[] = [];

      // process each ID
      for (let i = 0; i < ids.length; i++) {
        // if from our file owner, skip as it has globals
        if (ids[i] === id) {
          continue;
        }

        // sync to everywhere else
        proms.push(
          this.indexerPool.workerio.postAndReceiveMessage(
            ids[i],
            LSP_WORKER_THREAD_MESSAGE_LOOKUP.TRACK_GLOBAL,
            msg,
          ).response,
        );
      }

      // wait for all workers to finish
      await Promise.all(proms);
    }
  }
}
