import type { WASocket } from '../client.js'
import type { proto } from '@whiskeysockets/baileys'
import { tiktokCommand } from './tiktok.js'
import { htmlCommand } from './html.js'
import { snakeCommand } from './snake.js'

type CommandHandler = (sock: WASocket, key: proto.IMessageKey, args: string[]) => Promise<void>

const commands: Record<string, CommandHandler> = {
  tiktok: tiktokCommand,
  html: (sock, key) => htmlCommand(sock, key),
  snake: (sock, key) => snakeCommand(sock, key)
}

export function getCommand(name: string): CommandHandler | undefined {
  return commands[name.toLowerCase()]
}
