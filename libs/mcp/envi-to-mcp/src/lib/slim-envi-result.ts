import { SLIM_KEYS } from './slim-envi-keys.interface';

/** Removes slim keys in place from results coming back from IDL. */
export function SlimENVIResult(obj: any): void {
  if (obj === null || typeof obj !== 'object') {
    return;
  }

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      SlimENVIResult(obj[i]);
    }
    return;
  }

  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    if (SLIM_KEYS.some((name) => name === keys[i])) {
      delete obj[keys[i]];
    } else {
      SlimENVIResult(obj[keys[i]]);
    }
  }
}
