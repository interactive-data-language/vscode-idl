import { SlimENVISchema } from './slim-envi-schema';

describe('SlimENVISchema', () => {
  it('removes nested auxiliary properties and required entries without mutating the original', () => {
    const schema = {
      properties: {
        datasets: {
          items: {
            properties: { url: { type: 'string' }, auxiliary_url: {} },
            required: ['url', 'auxiliary_url'],
          },
        },
      },
    };
    const slim = SlimENVISchema(schema);

    expect(slim.properties.datasets.items).toEqual({
      properties: { url: { type: 'string' } },
      required: ['url'],
    });
    expect(schema.properties.datasets.items.required).toEqual([
      'url',
      'auxiliary_url',
    ]);
    expect(schema.properties.datasets.items.properties).toHaveProperty(
      'auxiliary_url',
    );
  });
});
