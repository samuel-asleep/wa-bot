import type { WASocket } from '../client.js'
import type { proto } from '@whiskeysockets/baileys'
import { generateMessageID } from '@whiskeysockets/baileys'

export async function sendHtml(
  sock: WASocket,
  key: proto.IMessageKey,
  payload: string,
  title: string
) {
  const jid = key.remoteJid!
  const responseId = `bot-html-${Date.now()}`

  const unifiedResponseData = Buffer.from(
    JSON.stringify({
      response_id: responseId,
      sections: [
        {
          view_model: {
            primitive: {
              __typename: 'GenAIaeacdsnwHtmlPrimitive',
              payload,
              trusted_sources: ['abztech']
            },
            __typename: 'GenAISingleLayoutViewModel'
          }
        }
      ]
    })
  ).toString('base64')

  await sock.relayMessage(
    jid,
    {
      messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {
          messageDisclaimerText: '',
          botResponseId: responseId
        }
      },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [{ messageType: 2, messageText: title }],
            unifiedResponse: {
              data: Buffer.from(unifiedResponseData, 'base64')
            },
            contextInfo: {
              forwardingScore: 1,
              isForwarded: true,
              forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' },
              forwardOrigin: 4
            }
          }
        }
      }
    },
    { messageId: generateMessageID(), useCachedGroupMetadata: false }
  )
}
