import { FixENVIFactory } from './fix-envi-factory';
import { SlimENVIResult } from './slim-envi-result';

/** Normalizes ENVI factory names and optionally removes auxiliary details. */
export function SanitizeENVIResult(result: unknown, slim = true): void {
  FixENVIFactory(result);
  if (slim) {
    SlimENVIResult(result);
  }
}
