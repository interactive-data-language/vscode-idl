// import { AnalyticsRepositoryRegistry } from '@idl/mcp/analytics-repository';
import {
  CreateENVIModelerWorkflow,
  ValidateENVIModelerWorkflow,
} from '@idl/envi/modeler';
import { LogManager } from '@idl/logger';
import { MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDLIndex } from '@idl/parsing/index';
import type { ENVIModelerEdge, ENVIModelerNode } from '@idl/types/envi/modeler';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { writeFileSync } from 'fs';

// const parsed2 = IDLTypeHelper.parseIDLType(serialize);

// console.log(StringifyDataForLog('', parsed));
// console.log(StringifyDataForLog('', serialize));
// console.log(StringifyDataForLog('', parsed2));

const model = {
  output_path:
    'c:\\Users\\Zachary.Norman\\Desktop\\scratch-sprint-review\\ml_change_detection.model',
  nodes: [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          name: 'time1_raster',
          display_name: 'Time 1 Image',
          description: 'Pre-event raster image',
          type: 'ENVIRaster',
        },
        {
          name: 'time2_raster',
          display_name: 'Time 2 Image',
          description: 'Post-event raster image',
          type: 'ENVIRaster',
        },
        {
          name: 'training_rois',
          display_name: 'Training ROIs',
          description: 'ROIs with Background (no change) and Change classes',
          type: 'ENVIROIArray',
        },
      ],
    },
    {
      id: 'intersection',
      type: 'task',
      display_name: 'Image Intersection',
      task_name: 'ImageIntersection',
    },
    {
      id: 'bandstack',
      type: 'task',
      display_name: 'Build Band Stack',
      task_name: 'BuildBandStack',
    },
    {
      id: 'normstats',
      type: 'task',
      display_name: 'Normalization Statistics',
      task_name: 'NormalizationStatistics',
    },
    {
      id: 'trainingdata',
      type: 'task',
      display_name: 'Extract Training Data',
      task_name: 'MLTrainingDataFromROIs',
    },
    {
      id: 'trainmodel',
      type: 'task',
      display_name: 'Train Random Forest Model',
      task_name: 'TrainRandomForest',
    },
    {
      id: 'classify',
      type: 'task',
      display_name: 'ML Classification',
      task_name: 'MachineLearningClassification',
    },
    {
      id: 'smoothing',
      type: 'task',
      display_name: 'Classification Smoothing',
      task_name: 'ClassificationSmoothing',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
      display_name: 'Workflow Outputs',
    },
    { id: 'view_result', type: 'view', display_name: 'View Result' },
  ],
  edges: [
    {
      from: 'inputs',
      from_parameters: ['time1_raster', 'time2_raster'],
      to: 'intersection',
      to_parameters: ['input_raster1', 'input_raster2'],
    },
    {
      from: 'intersection',
      from_parameters: ['output_raster1', 'output_raster2'],
      to: 'bandstack',
      to_parameters: ['input_raster1', 'input_raster2'],
    },
    {
      from: 'bandstack',
      from_parameters: ['output_raster'],
      to: 'normstats',
      to_parameters: ['input_raster'],
    },
    {
      from: 'bandstack',
      from_parameters: ['output_raster'],
      to: 'trainingdata',
      to_parameters: ['input_raster'],
    },
    {
      from: 'inputs',
      from_parameters: ['training_rois'],
      to: 'trainingdata',
      to_parameters: ['input_roi'],
    },
    {
      from: 'trainingdata',
      from_parameters: ['output_training_data'],
      to: 'trainmodel',
      to_parameters: ['input_training_data'],
    },
    {
      from: 'normstats',
      from_parameters: ['output_normalization_statistics'],
      to: 'trainmodel',
      to_parameters: ['input_normalization_statistics'],
    },
    {
      from: 'bandstack',
      from_parameters: ['output_raster'],
      to: 'classify',
      to_parameters: ['input_raster'],
    },
    {
      from: 'trainmodel',
      from_parameters: ['output_model'],
      to: 'classify',
      to_parameters: ['input_model'],
    },
    {
      from: 'normstats',
      from_parameters: ['output_normalization_statistics'],
      to: 'classify',
      to_parameters: ['input_normalization_statistics'],
    },
    {
      from: 'classify',
      from_parameters: ['output_raster'],
      to: 'smoothing',
      to_parameters: ['input_raster'],
    },
    {
      from: 'smoothing',
      from_parameters: ['output_raster'],
      to: 'outputs',
      to_parameters: [''],
    },
    {
      from: 'smoothing',
      from_parameters: ['output_raster'],
      to: 'view_result',
      to_parameters: ['input_raster'],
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
