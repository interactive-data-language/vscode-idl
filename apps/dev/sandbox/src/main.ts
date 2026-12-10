// import { AnalyticsRepositoryRegistry } from '@idl/mcp/analytics-repository';
import {
  CreateENVIModelerWorkflow,
  ValidateENVIModelerWorkflow,
} from '@idl/envi/modeler';
import { LogManager } from '@idl/logger';
import { GetTaskParametersContent, MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDLIndex } from '@idl/parsing/index';
import type { ENVIModelerEdge, ENVIModelerNode } from '@idl/types/envi/modeler';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';

// const parsed2 = IDLTypeHelper.parseIDLType(serialize);

// console.log(StringifyDataForLog('', parsed));
// console.log(StringifyDataForLog('', serialize));
// console.log(StringifyDataForLog('', parsed2));

const model = {
  filePath:
    'c:\\Users\\Zachary.Norman\\Desktop\\scratch-sprint-review\\ml_change_detection.model',
  nodes: [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'time1_raster',
          displayName: 'Time 1 Image',
          description: 'Pre-event raster image',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'time2_raster',
          displayName: 'Time 2 Image',
          description: 'Post-event raster image',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'training_rois',
          displayName: 'Training ROIs',
          description: 'ROIs with Background (no change) and Change classes',
          type: 'ENVIROIArray',
        },
      ],
    },
    {
      id: 'intersection',
      type: 'task',
      displayName: 'Image Intersection',
      taskName: 'ImageIntersection',
    },
    {
      id: 'bandstack',
      type: 'task',
      displayName: 'Build Band Stack',
      taskName: 'BuildBandStack',
    },
    {
      id: 'normstats',
      type: 'task',
      displayName: 'Normalization Statistics',
      taskName: 'NormalizationStatistics',
    },
    {
      id: 'trainingdata',
      type: 'task',
      displayName: 'Extract Training Data',
      taskName: 'MLTrainingDataFromROIs',
    },
    {
      id: 'trainmodel',
      type: 'task',
      displayName: 'Train Random Forest Model',
      taskName: 'TrainRandomForest',
    },
    {
      id: 'classify',
      type: 'task',
      displayName: 'ML Classification',
      taskName: 'MachineLearningClassification',
    },
    {
      id: 'smoothing',
      type: 'task',
      displayName: 'Classification Smoothing',
      taskName: 'ClassificationSmoothing',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
      displayName: 'Workflow Outputs',
    },
    { id: 'view_result', type: 'view', displayName: 'View Result' },
  ],
  edges: [
    {
      from: 'inputs',
      fromParameters: ['time1_raster', 'time2_raster'],
      to: 'intersection',
      toParameters: ['input_raster1', 'input_raster2'],
    },
    {
      from: 'intersection',
      fromParameters: ['output_raster1', 'output_raster2'],
      to: 'bandstack',
      toParameters: ['input_raster1', 'input_raster2'],
    },
    {
      from: 'bandstack',
      fromParameters: ['output_raster'],
      to: 'normstats',
      toParameters: ['input_raster'],
    },
    {
      from: 'bandstack',
      fromParameters: ['output_raster'],
      to: 'trainingdata',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['training_rois'],
      to: 'trainingdata',
      toParameters: ['input_roi'],
    },
    {
      from: 'trainingdata',
      fromParameters: ['output_training_data'],
      to: 'trainmodel',
      toParameters: ['input_training_data'],
    },
    {
      from: 'normstats',
      fromParameters: ['output_normalization_statistics'],
      to: 'trainmodel',
      toParameters: ['input_normalization_statistics'],
    },
    {
      from: 'bandstack',
      fromParameters: ['output_raster'],
      to: 'classify',
      toParameters: ['input_raster'],
    },
    {
      from: 'trainmodel',
      fromParameters: ['output_model'],
      to: 'classify',
      toParameters: ['input_model'],
    },
    {
      from: 'normstats',
      fromParameters: ['output_normalization_statistics'],
      to: 'classify',
      toParameters: ['input_normalization_statistics'],
    },
    {
      from: 'classify',
      fromParameters: ['output_raster'],
      to: 'smoothing',
      toParameters: ['input_raster'],
    },
    {
      from: 'smoothing',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
    {
      from: 'smoothing',
      fromParameters: ['output_raster'],
      to: 'view_result',
      toParameters: ['input_raster'],
    },
  ],
};

async function Main() {
  // const registry = new AnalyticsRepositoryRegistry([
  //   {
  //     url: 'http://localhost:9194',
  //   },
  // ]);

  // console.log(await registry.searchRepositories());

  const logManager = new LogManager({
    alert: () => {
      //
    },
  });

  // index
  const index = new IDLIndex(logManager, 1, false);

  // load global tokens
  index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

  const parsed = await index.indexFile(
    'C:\\Program Files\\NV5\\ENVI62\\custom_code\\SARscape\\SARsBasicMultilooking.task',
  );

  console.log(parsed);

  const registry = new MCPTaskRegistry({ logger: logManager, strict: false });

  registry.registerTasksFromGlobalTokens(
    index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.FUNCTION],
    index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.STRUCTURE],
  );

  const tasks = Object.keys(await registry.list());

  const outDir = join(process.cwd(), 'dist', 'task-export');

  // clear previous exports so removed tasks don't linger
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  /** Size of what we send the LLM for each task, sorted largest first */
  const sizes: { task: string; chars: number; tokens: number }[] = [];

  /**
   * Schema ideas:
   *
   * 1. Defs to share complex objects when we have more than one instance
   * 2. Remove factory, add that it before task execution when we know the IDL/ENVI Type to
   *    reduce schema overhead
   * 3. Related to 1, single return value from get tool parameters since we likely always have one
   *    shared data type
   */
  for (let i = 0; i < tasks.length; i++) {
    const tInfo = registry.getTaskDetail(tasks[i]);
    if (!tInfo) {
      continue;
    }

    writeFileSync(
      join(outDir, `${tasks[i]}-input.json`),
      JSON.stringify(tInfo.inputParameters, undefined, 2),
    );

    writeFileSync(
      join(outDir, `${tasks[i]}-output.json`),
      JSON.stringify(tInfo.outputParameters, undefined, 2),
    );

    // measure the exact payload from "get-envi-tool-parameters"
    const chars = GetTaskParametersContent(tInfo).join('').length;
    sizes.push({ task: tasks[i], chars, tokens: Math.round(chars / 4) });
  }

  sizes.sort((a, b) => b.chars - a.chars);

  /** Total characters across all tasks */
  const totalChars = sizes.reduce((sum, item) => sum + item.chars, 0);

  writeFileSync(
    join(outDir, '_sizes.csv'),
    ['task,chars,est_tokens']
      .concat(sizes.map((item) => `${item.task},${item.chars},${item.tokens}`))
      .join('\n'),
  );

  console.log(
    `Exported ${sizes.length} tasks, ${totalChars} chars (~${Math.round(
      totalChars / 4,
    )} tokens), median ~${sizes[Math.floor(sizes.length / 2)]?.tokens} tokens/task`,
  );

  return;

  const info = registry.getTaskDetail('SARsBasicMultilooking');

  console.log(info.structure);

  writeFileSync(
    'C:\\Users\\Zachary.Norman\\Documents\\node\\vscode-idl\\tmp\\info.json',
    JSON.stringify(info.structure, null, 2),
    'utf-8',
  );
  return;

  const errs = ValidateENVIModelerWorkflow(
    model.nodes as ENVIModelerNode[],
    model.edges as ENVIModelerEdge[],
    registry,
  );

  if (errs.length > 0) {
    console.log(errs);
    return;
  }

  const modelJson = CreateENVIModelerWorkflow(
    model.nodes as ENVIModelerNode[],
    model.edges as ENVIModelerEdge[],
    registry,
  );

  writeFileSync(
    'C:\\Users\\Zach\\Documents\\node\\vscode-idl\\apps\\sandbox\\src\\model.model',
    JSON.stringify(modelJson, null, 2),
    'utf-8',
  );
}

Main()
  .then(() => {
    process.exit();
  })
  .catch((err) => {
    console.log(err);
    process.exit(1);
  });
