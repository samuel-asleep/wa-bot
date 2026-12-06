# wa-bot — WhatsApp command bot

A TypeScript WhatsApp bot built on [Baileys v7](https://github.com/WhiskeySockets/Baileys), with a clean command-handler architecture and HTML-to-image rendering for rich replies.

## Commands

| Command | What it does |
| --- | --- |
| `tiktok <url>` | Download a TikTok video and send it back |
| `html` | Renders a styled interactive HTML component (piano) to an image |
| `snake` | Interactive snake game — on-screen buttons, server-tracked game state |

## Architecture

```
src/
  index.ts        — boots the socket, wires the handler
  client.ts       — Baileys WASocket setup (QR auth via terminal + local HTTP QR page)
  handler.ts      — parses messages, dispatches to commands
  commands/
    index.ts      — command registry (Record<string, Handler>)
    tiktok.ts     — media download
    html.ts       — HTML renderer
    snake.ts      — game session
  lib/
    botHtml.ts    — renders arbitrary HTML/CSS to a PNG and sends it
    tiktok.ts     — extraction
    react.ts      — emoji reactions
```

Key design decisions:

- **Command modules are isolated** — each is a function `(sock, key, args) => Promise<void>`; the registry maps names to handlers. Adding a command = one file + one line.
- **Client migration is cheap** — the Baileys socket lives only in `client.ts`; command modules take the `WASocket` type. This repo was migrated from `wam` to Baileys v7 without touching a single command.
- **HTML rendering instead of text** — rich UIs (games, cards) are written as HTML/CSS, rendered server-side to images via `botHtml.ts`, and sent as media. The snake game plays entirely over WhatsApp messages.

## Run

```bash
git clone https://github.com/samuel-asleep/wa-bot
cd wa-bot
npm install
npm run dev        # scan the QR code printed in terminal (or /qr page)
```

Auth session persists in `.auth/` (gitignored) — restarts don't re-pair.

## Stack

TypeScript · @whiskeysockets/baileys v7 · @hapi/boom (error envelope) · pino (logs) · tsx (dev)
