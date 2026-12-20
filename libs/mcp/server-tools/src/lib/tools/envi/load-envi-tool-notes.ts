import { GetExtensionPath } from '@idl/idl/files';
import { IDL_MCP_LOG, type LogManager } from '@idl/logger';
import type { MCPTaskRegistry } from '@idl/mcp/tasks';
import { existsSync, readFileSync } from 'fs';

/**
 * Notes for ENVI Tools that we bundle, by tool name
 */
export const ENVI_TOOL_NOTES_PATH = 'resources/agents/tool-notes/notes.json';

/**
 * Loads our notes for ENVI Tools into the registry. Problems are logged and
 * we continue without notes.
 *
 * The file has the shape `{ "envi": { "ToolName": ["note", ...] }, "idl": {} }`
 *
 * @returns True when we loaded notes
 */
export function LoadENVIToolNotes(
  registry: MCPTaskRegistry,
  logger?: LogManager,
  filePath = GetExtensionPath(ENVI_TOOL_NOTES_PATH),
): boolean {
  try {
    if (!existsSync(filePath)) {
      logger?.log({
        log: IDL_MCP_LOG,
        type: 'warn',
        content: `Unable to find ENVI Tool notes: ${filePath}`,
      });
      return false;
    }

    const parsed = JSON.parse(readFileSync(filePath, 'utf-8'));
    registry.addNotesForManyTasks(parsed?.envi || {});
    return true;
  } catch (err) {
    logger?.log({
      log: IDL_MCP_LOG,
      type: 'error',
      content: [`Error loading ENVI Tool notes: ${filePath}`, err],
    });
    return false;
  }
}
