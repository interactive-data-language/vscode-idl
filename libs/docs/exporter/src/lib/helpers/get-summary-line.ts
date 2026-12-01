import type { GlobalIndexedToken } from '@idl/parsing/index';
import { IDL_DOCS_HEADERS } from '@idl/parsing/syntax-tree';

import { CleanDocs } from './clean-docs';

/** Max length of summary lines so index pages stay compact */
const MAX_LENGTH = 160;

/**
 * Gets a single-line summary (first sentence of the first paragraph) from the
 * docs of a token so we can show it next to links in lists.
 *
 * Returns an empty string if there are no docs
 */
export function GetSummaryLine(item: GlobalIndexedToken) {
  const docs = (item as any).meta?.docsLookup?.[IDL_DOCS_HEADERS.DEFAULT];
  if (typeof docs !== 'string') {
    return '';
  }

  // first paragraph only
  const paragraph =
    CleanDocs(docs)
      .trim()
      .split(/\r?\n\s*\r?\n/)[0] ?? '';

  // skip code blocks, lists, and tables
  if (/^(```|[-*|#>]|\d+\.)/.test(paragraph)) {
    return '';
  }

  /** Collapse to a single line and keep the first sentence */
  const flat = paragraph.replace(/\s+/g, ' ').trim();
  const sentence = /^.*?[.!?](?=\s|$)/.exec(flat)?.[0] ?? flat;

  return sentence.length > MAX_LENGTH
    ? `${sentence.substring(0, MAX_LENGTH - 3).trimEnd()}...`
    : sentence;
}

/**
 * Header lines for markdown tables created with `CreateLinkLine`
 */
export const LINK_TABLE_HEADER = ['| Name | Description |', '| --- | --- |'];

/**
 * Formats a markdown table row with a link and optional summary
 */
export function CreateLinkLine(display: string, link: string, summary: string) {
  /** Pipes break table cells */
  const escape = (text: string) => text.replace(/\|/g, '\\|');
  return `| [${escape(display)}](${link}) | ${escape(summary)} |`;
}
