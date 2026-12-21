import { IDL_AGENT_SERVER } from '@idl/logger';
import type { MCPInstructionsRegistry as InstructionsRegistry } from '@idl/mcp/instructions';
import { DEFAULT_AGENT_SERVER_CONFIG } from '@idl/types/agents';
import { copy } from 'fast-copy';

import {
  LOG_MANAGER,
  MCP_INSTRUCTION_REGISTRY,
} from '../mcp/create-standalone-mcp-server';
import { Chat } from './chat.class';

const SEPARATOR = '\n\n---\n\n';
const Join = (...items: string[]) => items.join(SEPARATOR);

jest.mock('../mcp/create-standalone-mcp-server', () => {
  const { MCPInstructionsRegistry } = jest.requireActual<{
    MCPInstructionsRegistry: typeof InstructionsRegistry;
  }>('@idl/mcp/instructions');
  return {
    LOG_MANAGER: { log: jest.fn() },
    MCP_INSTRUCTION_REGISTRY: new MCPInstructionsRegistry(),
  };
});
jest.mock('./copilot/copilot-chat-framework.class', () => ({
  CopilotChatFramework: jest.fn(),
}));

function CreateChat(instructions: string[] = []) {
  const config = copy(DEFAULT_AGENT_SERVER_CONFIG);
  config.agent.mcp.instructionsWhitelist = ['envi', 'idl', 'envi-idl', 'none'];
  config.agent.mcp.instructionsBlacklist = ['app-help'];
  return new Chat(config, instructions);
}

describe('Chat host instructions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    for (const [id, content] of Object.entries({
      todo: 'Tasks',
      fs: 'Files',
      envi: 'ENVI',
      idl: 'IDL',
      'envi-idl': '---\nincludes: [envi, idl]\n---\nCombined',
      'app-help': '---\nhidden: true\nincludes: [guide]\n---\nApp help',
      guide: 'Guide',
    })) {
      MCP_INSTRUCTION_REGISTRY.addInstruction(id, content, true);
    }
  });

  it('uses blank instructions when nothing is selectable', async () => {
    const config = copy(DEFAULT_AGENT_SERVER_CONFIG);
    config.agent.mcp.instructionsWhitelist = ['not-installed'];
    const chat = new Chat(config);
    const result = await chat.listChatInstructions();
    expect(result).toEqual({ options: [], defaultInstructions: '' });
    expect(
      chat.getSystemInstructions(result.defaultInstructions, 'Tools'),
    ).toBe('');
    expect(
      new Chat(config, ['app-help']).getSystemInstructions('', 'Tools'),
    ).toBe(Join('App help', 'Guide'));
  });

  it('prevents direct selection of a hidden host instruction', () => {
    const chat = CreateChat();
    expect(() => chat.getSystemInstructions('app-help', 'Tools')).toThrow();
    expect(chat.getSystemInstructions('envi', 'Tools')).toBe(
      `${Join('Tasks', 'Files', 'ENVI')}\n\nTools`,
    );
  });

  it('rejects blocked instructions selected directly or through includes', () => {
    const config = copy(DEFAULT_AGENT_SERVER_CONFIG);
    config.agent.mcp.instructionsWhitelist = ['envi-idl', 'envi'];
    const chat = new Chat(config);
    for (const id of ['idl', 'envi-idl']) {
      expect(() => chat.getSystemInstructions(id, 'Tools')).toThrow(
        'Unknown or disabled instruction selection',
      );
    }
  });

  it('preserves the existing composition when the host omits the list', () => {
    expect(CreateChat().loadManyInstructions(['todo', 'fs', 'envi'])).toBe(
      Join('Tasks', 'Files', 'ENVI'),
    );
    expect(LOG_MANAGER.log).not.toHaveBeenCalled();
  });

  it.each([
    ['envi', ['ENVI']],
    ['idl', ['IDL']],
    ['envi-idl', ['Combined', 'ENVI', 'IDL']],
    ['none', []],
  ])('appends hidden help with selection %s', (selection, selectedContent) => {
    const expected = Join(
      'Tasks',
      'Files',
      ...selectedContent,
      'App help',
      'Guide',
    );
    expect(
      CreateChat(['app-help']).loadManyInstructions(['todo', 'fs', selection]),
    ).toBe(expected);
  });

  it('keeps hidden help out of the instruction picker', () => {
    expect(
      MCP_INSTRUCTION_REGISTRY.getInstructionOptionsForUI().map(
        (option) => option.id,
      ),
    ).not.toContain('app-help');
  });

  it('deduplicates includes and skips unknown host IDs', () => {
    MCP_INSTRUCTION_REGISTRY.addInstruction(
      'envi',
      '---\nincludes: [app-help]\n---\nENVI',
      true,
    );
    MCP_INSTRUCTION_REGISTRY.addInstruction(
      'guide',
      '---\nincludes: [envi]\n---\nGuide',
      true,
    );
    const chat = CreateChat([
      'APP-HELP',
      'app-help',
      'missing',
      'MISSING',
      'guide',
      'FS',
    ]);

    expect(chat.loadManyInstructions(['todo', 'fs', 'envi'])).toBe(
      Join('Tasks', 'Files', 'ENVI', 'App help', 'Guide'),
    );
    expect(LOG_MANAGER.log).toHaveBeenCalledTimes(1);
    expect(LOG_MANAGER.log).toHaveBeenCalledWith({
      log: IDL_AGENT_SERVER,
      type: 'warn',
      content: 'Skipping unknown always-included instruction "missing"',
    });
    expect(() => chat.loadManyInstructions(['unknown-selection'])).toThrow(
      'Unknown instructions type',
    );
  });

  it('keeps the startup list separate from config and other chat services', () => {
    const config = copy(DEFAULT_AGENT_SERVER_CONFIG);
    config.agent.defaultInstructions = 'envi';
    const ids = ['app-help'];
    const chat = new Chat(config, ids);
    ids.splice(0, 1, 'idl');

    expect(chat.loadManyInstructions(['none'])).toBe(Join('App help', 'Guide'));
    expect(new Chat(config).loadManyInstructions(['none'])).toBe('');
    expect(config.agent.defaultInstructions).toBe('envi');
  });
});
