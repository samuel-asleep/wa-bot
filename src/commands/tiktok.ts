import type { WASocket } from '../client.js'
import type { proto } from '@whiskeysockets/baileys'
import { fetchTikTok, streamTikTokVideo } from '../lib/tiktok.js'
import { react, clearReaction } from '../lib/react.js'

export async function tiktokCommand(sock: WASocket, key: proto.IMessageKey, args: string[]) {
  const jid = key.remoteJid!
  const url = args[0]

  if (!url) {
    await sock.sendMessage(jid, { text: 'Usage: !tiktok <url>' }, { quoted: { key, message: {} } })
    return
  }

  await react(sock, key, '⏳')

  try {
    const info = await fetchTikTok(url)
    const buffer = await streamTikTokVideo(info.videoUrl)
    const caption = [`@${info.author}`, info.title].filter(Boolean).join('\n')

    await sock.sendMessage(jid, {
      video: buffer,
      mimetype: 'video/mp4',
      caption
    })

    await clearReaction(sock, key)
  } catch (err) {
    await react(sock, key, '❌')
    throw err
  }
}
