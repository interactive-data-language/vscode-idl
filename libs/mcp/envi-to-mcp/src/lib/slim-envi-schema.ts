import { SLIM_KEYS } from './slim-envi-keys.interface';

/**
 * Returns a deep copy of a JSON schema without slim properties or required keys.
 */
export function SlimENVISchema<T>(schema: T): T {
  if (schema === null || typeof schema !== 'object') {
    return schema;
  }

  if (Array.isArray(schema)) {
    return schema.map((item) => SlimENVISchema(item)) as T;
  }

  const copy: { [key: string]: any } = {};
  const keys = Object.keys(schema);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const val = (schema as any)[key];

    switch (true) {
      case key === 'properties' && val !== null && typeof val === 'object': {
        const props: { [key: string]: any } = {};
        const names = Object.keys(val);
        for (let j = 0; j < names.length; j++) {
          if (!SLIM_KEYS.some((name) => name === names[j])) {
            props[names[j]] = SlimENVISchema(val[names[j]]);
          }
        }
        copy[key] = props;
        break;
      }
      case key === 'required' && Array.isArray(val):
        copy[key] = val.filter(
          (name) => !SLIM_KEYS.some((slimKey) => slimKey === name),
        );
        break;
      default:
        copy[key] = SlimENVISchema(val);
        break;
    }
  }

  return copy as T;
}
