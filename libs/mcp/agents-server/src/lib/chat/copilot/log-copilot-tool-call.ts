import { USER_AGENTS_FOLDER } from '@idl/idl/files';
import { appendFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';

/** Append each tool invocation only when the host opts in to logging. */
export function LogCopilotToolCall(tool: string): void {
  if (process.env.IDL_AGENT_TOOL_LOG_ENABLED !== 'true') {
    return;
  }

  const file =
    process.env.IDL_AGENT_TOOL_LOG ||
    join(USER_AGENTS_FOLDER, 'tool-calls.jsonl');
  try {
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(
      file,
      JSON.stringify({ timestamp: new Date().toISOString(), tool }) + '\n',
      'utf8',
    );
  } catch (error) {
    console.error(
      `[CopilotChatService] Could not append tool log "${file}":`,
      error,
    );
  }
}
