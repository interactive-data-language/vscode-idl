import type { IParameterOrPropertyDetails } from '@idl/types/idl-data-types';

import { CleanDocs } from './clean-docs';
import { CleanParamLink } from './clean-param-link';
import { GetTypeBadge } from './get-type-badge';

/**
 * From a property, creates docs
 */
export function DocsForProperty(prop: IParameterOrPropertyDetails) {
  // escape underscores so markdown doesn't treat them as emphasis
  const escape = (text: string) => text.replace(/_/g, '\\_');
  // underscores in the id can be parsed as emphasis and break the custom anchor
  return `### ${escape(prop.display)} {#prop-${CleanParamLink(
    prop.display.toLowerCase(),
  ).replace(/_/g, '-')}}\n\n${GetTypeBadge(prop.type)}\n\n${CleanDocs(prop.docs)}\n\n`;
}
