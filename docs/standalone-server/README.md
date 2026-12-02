# Standalone agents server

The agents server (`apps/agents/server`) is built and shipped as a single file, `dist/apps/agents/server/main.js`. It runs in one of two modes.

## Modes

| Mode          | How                                           | Behavior                                                                                                                    |
| ------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Standalone    | `node main.js`                                | Loads config, validates it, and starts on port 3000. Prints problems and exits with code 1 if IDL or the LLM is not set up. |
| Worker thread | `new Worker('main.js')` from Node or Electron | Waits for the host to send messages. Nothing heavy happens until `start`, so the host can check and fix the config first.   |

The server owns `desktop-agents.config.json`. Hosts read and change it through messages and do not share any code with the server. Their only contract is the protocol below and `protocolVersion`.

## Protocol

Messages are JSON strings sent with `postMessage` in both directions. The types are in [protocol.interface.ts](../../apps/agents/server/src/protocol.interface.ts). Hosts should keep their own copy.

```mermaid
sequenceDiagram
  participant H as Host
  participant W as Server worker
  W->>H: hello { protocolVersion }
  H->>W: validate
  W->>H: validation { problems }
  H->>W: update-config (if problems)
  H->>W: start { overrides }
  W->>H: ready { port }
  W-->>H: log
  H->>W: stop
```

Host to server. Every request except `stop` has a numeric `id` that is echoed in the response.

| Type                 | Fields                        | Response                                                                     |
| -------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| `get-config`         |                               | `config`                                                                     |
| `update-config`      | `config` (partial)            | `config`. Deep-merged, defaults filled, saved to disk. Arrays are replaced.  |
| `validate`           | `overrides?` (`idlDirectory`) | `validation` with `problems`. No side effects.                               |
| `list-idl-locations` |                               | `idl-locations` with `locations`, the IDL 9.2+ folders found (newest first). |
| `start`              | `overrides?` (`host`, `port`, `idlDirectory`, `alwaysIncludeInstructions`) | `ready` with `port`, or `error`. Validates again before starting.            |
| `stop`               |                               | None. The worker shuts down and exits.                                       |

Server to host.

| Type    | Fields                                | Notes                                                                         |
| ------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| `hello` | `protocolVersion`                     | First message. Refuse to continue if the version differs.                     |
| `log`   | `level`, `log`, `content`             | Forwarded from the server's log manager and `console`.                        |
| `error` | `id?`, `code`, `message`, `problems?` | Codes: `INVALID_CONFIG`, `ALREADY_STARTED`, `START_FAILED`, `REQUEST_FAILED`. |

The agents server requires IDL 9.2 or newer. Leave `idl.directory` empty for automatic detection, or set it to the directory containing the IDL executable. A configured directory is never silently replaced by another installation.

To preview and then launch a specific install without changing the saved setting, send the same `overrides.idlDirectory` with both `validate` and `start`. Each request uses its own override; omitting it uses the saved setting, and an empty string requests automatic detection. An invalid override produces the same validation problems as an invalid saved directory (`start` returns `INVALID_CONFIG`).

- `IDL_NOT_FOUND`: automatic detection could not find a supported installation.
- `IDL_DIRECTORY_INVALID`: the configured directory does not contain the IDL executable.
- `IDL_VERSION_UNSUPPORTED`: the resolved executable directory identifies an IDL release older than 9.2. A custom directory with an executable but no recognizable IDL version in its path is accepted.
- `LLM_NOT_CONFIGURED`: the selected model provider is missing required settings.

Unknown message types are ignored, so older and newer hosts and servers can coexist.

After `start`, config changes need a new worker. If `start` fails (`START_FAILED`) the worker exits.

### Host-provided instructions

The host can include additional registered instruction IDs in every chat:

```json
{
  "id": 7,
  "type": "start",
  "overrides": {
    "alwaysIncludeInstructions": ["app-help-v2"]
  }
}
```

These are IDs, not folder paths or instruction text. The host must arrange for
the instructions to be registered through the existing instruction-loading flow
(for example, packaged `config/instructions` files).

- Instructions are appended after `todo`, `fs`, and the selected chat instruction,
  including when the selection is `none`.
- IDs are case-insensitive. Repeated IDs and overlapping recursive `includes`
  are loaded once per composition, with the first occurrence taking precedence.
- Unknown IDs in the host list are skipped with a warning forwarded through
  the existing worker `log` messages. Unknown selected chat instructions still
  produce an error.
- `hidden: true` and dropdown allow/block lists do not prevent automatic
  inclusion. Use `hidden: true` on app help if it should not appear in the picker.
- The list defaults to empty. It is runtime-only: it is not part of saved config,
  `get-config`, HTTP config settings, or chat requests. Start a new worker to
  change it.

The host app is responsible for trusting the IDs and their resolved content,
including recursive `includes`. The server does not restrict instruction sources.
This additive startup override does not change protocol version 1.

## Example

[launch-as-worker.example.cjs](../../apps/agents/server/src/examples/launch-as-worker.example.cjs) is a self-contained host that runs `hello`, `list-idl-locations`, `validate`, `start`, then `stop` on Ctrl+C.

```bash
nx build agents-server
node apps/agents/server/src/examples/launch-as-worker.example.cjs
```

Set `AGENTS_SERVER_FILE` to launch a different `main.js`.

## Electron

Use the same code from the main process, with these differences:

- Point at the unpacked `main.js` (outside `app.asar`) since workers cannot load files from inside the archive.
- Set `NODE_PATH` to `<resources>/app.asar.unpacked/node_modules` in the worker's `env`. Some dependencies are not bundled, and the worker does not resolve them the way the main process does. The example does this when `process.resourcesPath` is set.
- The worker's stdout is not surfaced, so use the `log` messages.
