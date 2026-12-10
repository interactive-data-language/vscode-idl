import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_TEXT_SANITIZATION: IAutoENVIModelerTest = {
  suiteName: 'Text sanitization for special characters',
  fileName: 'text-sanitization.1.spec.ts',
  tests: [
    {
      name: 'removes emojis and control characters',
      nodes: [
        {
          id: 'input_params',
          type: 'inputparameters',
          displayName: 'Input Parameters 🚀',
          parameters: [
            {
              parameterName: 'input_raster',
              displayName: 'Input File 📁',
              description:
                'Select your input raster file\u0000with embedded null character',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'threshold_value',
              displayName: 'Threshold Value ⚡',
              description:
                'Enter threshold\u0001\u0002\u0003with control chars',
              type: 'Double',
            },
          ],
          comment: 'Input parameters with emojis 🎯 and special chars\u007F',
        },
        {
          id: 'process_task',
          type: 'task',
          displayName: 'Process Data 🔥',
          taskName: 'SpectralIndex',
          comment:
            'Processing step\nwith emoji 💡 and\u0000null\u001Fcontrol chars',
        },
        {
          id: 'output_params',
          type: 'outputparameters',
          displayName: 'Output Results ✨',
        },
        {
          id: 'view_result',
          type: 'view',
          displayName: 'View Output 👀',
          comment: 'Display final\u009Fresult with high control char',
        },
      ],
      edges: [
        {
          from: 'input_params',
          fromParameters: ['input_raster'],
          to: 'process_task',
          toParameters: ['input_raster'],
        },
        {
          from: 'input_params',
          fromParameters: ['threshold_value'],
          to: 'process_task',
          toParameters: ['index'],
        },
        {
          from: 'process_task',
          fromParameters: ['output_raster'],
          to: 'output_params',
          toParameters: ['output_raster'],
        },
        {
          from: 'process_task',
          fromParameters: ['output_raster'],
          to: 'view_result',
          toParameters: ['input_raster'],
        },
      ],
    },
    {
      name: 'preserves international characters',
      nodes: [
        {
          id: 'input_params',
          type: 'inputparameters',
          displayName: "Paramètres d'entrée",
          parameters: [
            {
              parameterName: 'fichier',
              displayName: "Fichier d'entrée",
              description: "Sélectionnez votre fichier d'entrée",
              type: 'ENVIRaster',
            },
          ],
          comment: 'Paramètres en français',
        },
        {
          id: 'process',
          type: 'task',
          displayName: 'Procesamiento de Datos',
          taskName: 'SpectralIndex',
          comment: 'Paso de procesamiento en español',
        },
        {
          id: 'ausgabe',
          type: 'outputparameters',
          displayName: 'Ausgabeparameter',
        },
      ],
      edges: [
        {
          from: 'input_params',
          fromParameters: ['fichier'],
          to: 'process',
          toParameters: ['input_raster'],
        },
        {
          from: 'process',
          fromParameters: ['output_raster'],
          to: 'ausgabe',
          toParameters: ['output_raster'],
        },
      ],
    },
  ],
};
