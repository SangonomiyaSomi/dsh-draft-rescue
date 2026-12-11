# dsh-draft-rescue

**Don't lose what you typed.** DSH keeps an unsent draft in your browser even when the session it belongs to is gone from the sidebar. This plugin finds those drafts, lists them, and lets you copy, download, or restore them into a real session.

**别再丢草稿。** 即使某个会话已经不在侧边栏里，DSH 仍把未发送的草稿留在浏览器本地。这个插件把这类「隐藏会话」的草稿找出来，可以查看、复制、下载，或直接恢复到一个可打开的会话里。

## The problem

Input drafts are persisted by the Web UI in `localStorage` under `dsh.conversation.<sessionId>` (the value is `{ draft: { text }, view, viewRequest }`). When a session is never committed to the workspace list — or when it falls out of the list — there is no entry point to reopen it, and the draft sitting in `localStorage` is unreachable through the UI. The text is still there; the door is not.

DSH 的输入草稿保存在浏览器 `localStorage` 的 `dsh.conversation.<sessionId>` 键下。如果会话没有进入工作区的会话列表（或已从列表消失），界面上就没有入口再打开它，草稿虽然还在本地，却无从找回。

## What it does

- Scans the current workspace's persisted drafts and lists every session that has non-empty text but is **not reachable** from the sidebar (including sessions that were never committed to the workspace list).
- Shows a panel with each hidden session's draft preview, its length, and where it came from.
- Lets you act on each one:
  - **Open** — open the session if the session file exists (`uiWorkspace.openSession`).
  - **Restore into new session** — create a new session in the current workspace and prefill its composer with the recovered text (`uiWorkspace.startSession({ prompt, whenDraftExists: 'append' })`), so you can send it immediately.
  - **Copy** — copy the draft to the clipboard.
  - **Download** — save the draft as a `.txt` file.
  - **Delete** — remove the stale `localStorage` key after you've recovered or discarded it.
- A pinned panel row in the left sidebar (the panel list, after Plugins and Schedules) shows how many drafts are waiting and opens the rescue page; nothing scans in the background.

## Where it runs

- Browser-side plugin for the DSH Web UI (`dsh.client.platform: "web"`).
- Requires DSH `0.2.3-alpha.2` or a later compatible build (`engines.dsh`).
- No network requests, no telemetry. It only reads and (when you ask) writes the `dsh.conversation.*` keys in your browser's `localStorage`, plus uses the public DSH slot APIs to open/prefill sessions.

## Install

From GitHub (this repository):

```sh
git clone https://github.com/SangonomiyaSomi/dsh-draft-rescue
dsh plugin add ./dsh-draft-rescue
```

Or install the prebuilt package attached to the [v0.1.1 release](https://github.com/SangonomiyaSomi/dsh-draft-rescue/releases/tag/v0.1.1).

Refresh the Web UI after installing, then look for the **"Draft rescue"** row in the left sidebar's panel list.

## Usage

1. Click the **Draft rescue** row in the left sidebar (the badge = number of drafts found).
2. Review the list: each row shows the draft's first line, character count, and session id.
3. Choose **Restore into new session** to keep the text and send it from a normal session — this is the safe path when the original session no longer exists.
4. If the original session file still exists, **Open** it instead and the draft will be waiting in its composer.

## How it works

DSH's Web UI persists composer text via `localStorage` under `dsh.conversation.<sessionId>` and restores it with `readConversationDraft(sessionId)`. The plugin inverts that storage format, enumerates the current workspace's known and unknown `dsh.conversation.*` keys, and cross-references them with the sessions reported by the workspace (`useSessions`). Anything with text that cannot be opened from the sidebar is offered for recovery. Session creation and opening go through the host-provided `uiWorkspace` service, so no private endpoints are used.

## Development

```sh
npm run check   # node --check on index.js and client.js
```

A bundle install is exercised with:

```sh
dsh plugin add <absolute path to this folder>
```

The plugin declares `dsh.bundle.patch` (`cordis.patch.yml`) so it installs as a bundle, and `dsh.client` so the browser half loads.

## License

MIT
