import type {
  AvailableModelsRequest,
  AvailableModelsResponse,
  ChatInstructionsResponse,
  ChatMessageRequest,
  ExamplePromptsResponse,
} from '@idl/types/chat';
import { Router } from 'express';

import type { AgentManager } from '../chat/agent-manager.class';
import type { Chat } from '../chat/chat.class';
import { ValidateRequestHeaders } from '../helpers/validate-request-headers';

/**
 * Idle time (in milliseconds) with no bytes written to an SSE response before
 * a keepalive comment is sent to prevent proxy/connection timeouts.
 */
const KEEPALIVE_INTERVAL_MS = 15000;

/**
 * Create chat routes
 */
export function CreateChatRoutes(source: AgentManager | Chat): Router {
  const router = Router();
  const getChat = () => ('resolve' in source ? source.resolve() : source);

  /**
   * POST /api/chat/models
   * Returns list of available models from the configured provider.
   * Uses POST so optional `requestHeaders` (e.g. bearer tokens) stay out of the URL.
   */
  router.post('/models', async (req, res) => {
    try {
      const { requestHeaders } = (req.body ?? {}) as AvailableModelsRequest;

      const headerError = ValidateRequestHeaders(requestHeaders);
      if (headerError !== undefined) {
        res.status(400).json({ error: headerError });
        return;
      }

      const chat = getChat();
      const models = await chat.listModels(requestHeaders);
      const defaultModel = await chat.defaultModelID();
      const resp: AvailableModelsResponse = {
        models,
        defaultModelID: defaultModel,
      };

      res.json(resp);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to list models',
      });
    }
  });

  /**
   * GET /api/chat/example-prompts
   * Returns the configured list of example prompts for the welcome screen.
   */
  router.get('/example-prompts', (_req, res) => {
    try {
      const resp: ExamplePromptsResponse = {
        prompts: getChat().listExamplePrompts(),
      };

      res.json(resp);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to list example prompts',
      });
    }
  });

  /**
   * GET /api/chat/instructions
   * Returns the configured list of chat instruction options and the default selection.
   */
  router.get('/instructions', async (_req, res) => {
    try {
      const resp: ChatInstructionsResponse =
        await getChat().listChatInstructions();
      res.json(resp);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to list instructions',
      });
    }
  });

  /**
   * POST /api/chat/:sessionId/cancel
   * Interrupts the in-flight turn for a session without closing the session
   * itself, so follow-up messages keep full context.
   */
  router.post('/:sessionId/cancel', async (req, res) => {
    try {
      await getChat().cancel(req.params.sessionId);
      res.status(204).end();
    } catch (error) {
      console.error('Error in /:sessionId/cancel endpoint:', error);
      res.status(500).json({
        error:
          error instanceof Error ? error.message : 'Failed to cancel session',
      });
    }
  });

  /**
   * POST /api/chat/message
   * Streams chat completion using Server-Sent Events (SSE)
   */
  router.post('/message', async (req, res) => {
    try {
      const request = req.body as ChatMessageRequest;

      // Validate request
      if (!request.message || !request.model || !request.sessionId) {
        res.status(400).json({
          error: 'Missing required fields: message, model, sessionId',
        });
        return;
      }

      // Validate per-request headers
      const headerError = ValidateRequestHeaders(request.requestHeaders);
      if (headerError !== undefined) {
        res.status(400).json({ error: headerError });
        return;
      }

      const chat = getChat();

      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

      // Sends an SSE comment (ignored by clients) whenever nothing has been
      // written for a while, so long tool calls don't trip a proxy timeout.
      let lastWriteTime = Date.now();
      const keepaliveTimer = setInterval(() => {
        if (Date.now() - lastWriteTime >= KEEPALIVE_INTERVAL_MS) {
          res.write(': keepalive\n\n');
          lastWriteTime = Date.now();
        }
      }, KEEPALIVE_INTERVAL_MS);

      // Only this response owns the turn. A rejected overlapping request
      // must not interrupt the conversation that was already running.
      const connection = new AbortController();
      res.once('close', () => {
        if (!res.writableEnded) {
          connection.abort();
        }
      });

      try {
        // Stream the response — let the generator run to exhaustion so the
        // optional 'title' chunk (emitted after 'done') is also sent.
        for await (const chunk of chat.streamChatCompletion(
          request,
          connection.signal,
        )) {
          if (connection.signal.aborted) {
            return;
          }
          // Format as SSE
          const sseData = `data: ${JSON.stringify(chunk)}\n\n`;
          res.write(sseData);
          lastWriteTime = Date.now();

          // End immediately on errors or cancellation
          if (chunk.type === 'error' || chunk.type === 'cancelled') {
            res.end();
            return;
          }
        }

        // Generator exhausted — close the connection
        res.end();
      } finally {
        clearInterval(keepaliveTimer);
      }
    } catch (error) {
      console.error('Error in /message endpoint:', error);

      // Send error event if headers not sent yet
      if (!res.headersSent) {
        res.status(500).json({
          error:
            error instanceof Error ? error.message : 'Internal server error',
        });
      } else {
        // Send error as SSE if already streaming
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            content: '',
            error:
              error instanceof Error ? error.message : 'Internal server error',
          })}\n\n`,
        );
        res.end();
      }
    }
  });

  return router;
}
