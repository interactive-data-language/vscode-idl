import type { ITaskInformation } from '../mcp-task-registry.interface';

/**
 * Builds the text content that we return to an LLM describing the
 * parameters for a task
 *
 * Each block is plain JSON (notes are prefixed) so callers can parse it.
 *
 * Shared so that the MCP tool, exports, and tests all see the same payload
 */
export function GetTaskParametersContent(detail: ITaskInformation): string[] {
  /** Text blocks to return */
  const content = [
    JSON.stringify(detail.inputParameters),
    JSON.stringify(detail.outputParameters),
  ];

  // check for notes
  if (Array.isArray(detail.notes)) {
    content.push(`Additional notes: ${JSON.stringify(detail.notes)}`);
  }

  return content;
}
