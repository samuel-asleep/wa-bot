import makeWASocket, {
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
  type WASocket
} from '@whiskeysockets/baileys'
import pino from 'pino'

export type { WASocket }

export async function createClient(): Promise<{ sock: WASocket, saveCreds: () => Promise<void> }> {
  const logger = pino({ level: 'silent' })
  const { state, saveCreds } = await useMultiFileAuthState('.auth')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    logger
  })

  return { sock, saveCreds }
}
