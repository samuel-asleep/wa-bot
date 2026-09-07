import { createClient } from './client.js'
import { registerHandlers } from './handler.js'
import { DisconnectReason } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode-terminal'

async function start() {
  const { sock, saveCreds } = await createClient()

  sock.ev.process(async (events) => {
    if (events['connection.update']) {
      const { connection, lastDisconnect, qr } = events['connection.update']

      if (qr) qrcode.generate(qr, { small: true })

      if (connection === 'open') console.log('Connected')

      if (connection === 'close') {
        const code = (lastDisconnect?.error as Boom)?.output?.statusCode
        const loggedOut = code === DisconnectReason.loggedOut
        console.log('Disconnected — code:', code, loggedOut ? '(logged out)' : '(reconnecting)')
        if (!loggedOut) start()
      }
    }

    if (events['creds.update']) {
      await saveCreds()
    }

    if (events['messages.upsert']) {
      const { messages, type } = events['messages.upsert']
      if (type === 'notify') {
        for (const msg of messages) {
          await registerHandlers(sock, msg)
        }
      }
    }
  })
}

start()
