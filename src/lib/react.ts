import type { WASocket } from '../client.js'
import type { proto } from '@whiskeysockets/baileys'

export async function react(sock: WASocket, key: proto.IMessageKey, emoji: string) {
  await sock.sendMessage(key.remoteJid!, {
    react: { text: emoji, key }
  })
}

export async function clearReaction(sock: WASocket, key: proto.IMessageKey) {
  await react(sock, key, '')
}
