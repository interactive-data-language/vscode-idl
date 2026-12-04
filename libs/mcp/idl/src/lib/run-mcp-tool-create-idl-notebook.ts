import { CreateNewIDLNotebook } from '@idl/notebooks/shared';
import type {
  MCPTool_CreateIDLNotebook,
  MCPToolParams,
  MCPToolResponse,
} from '@idl/types/mcp';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname } from 'path';

/**
 * Core logic for creating an IDL Notebook.
 *
 * Writes the notebook file to disk. Does not open it in any editor —
 * the VS Code wrapper handles opening and formatting.
 */
export async function RunMCPTool_CreateIDLNotebook(
  params: MCPToolParams<MCPTool_CreateIDLNotebook>,
): Promise<MCPToolResponse<MCPTool_CreateIDLNotebook>> {
  const nbAsBytes = await CreateNewIDLNotebook(params);

  const dir = dirname(params.filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  writeFileSync(params.filePath, nbAsBytes);

  return { success: true, result: 'Created IDL notebook' };
}
