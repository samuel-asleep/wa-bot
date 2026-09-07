import type { WASocket } from './client.js'
import type { WAMessage, proto } from '@whiskeysockets/baileys'
import { getCommand } from './commands/index.js'
import { react } from './lib/react.js'

function extractText(msg: proto.IMessage | null | undefined): string | undefined {
  return (
    msg?.conversation ??
    msg?.extendedTextMessage?.text ??
    undefined
  )
}

export async function registerHandlers(sock: WASocket, m: WAMessage) {
  if (m.key.fromMe || !m.message) return

  const text = extractText(m.message)?.trim()
  if (!text?.startsWith('!')) return

  const [rawName, ...args] = text.slice(1).split(/\s+/)
  const cmd = getCommand(rawName)
  if (!cmd) return

  console.log(`[cmd] !${rawName}`, args)

  try {
    await cmd(sock, m.key, args)
  } catch (err) {
    console.error(`[${rawName}] error:`, err)
    try {
      await react(sock, m.key, '❌')
    } catch (reactErr) {
      console.error(`[${rawName}] react failed:`, reactErr)
    }
  }
}
