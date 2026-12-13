import type { Channel } from './channel'

const GRAPH = 'https://graph.facebook.com/v21.0'

export class InstagramChannel implements Channel {
  constructor(private accessToken: string, private igUserId: string) {}

  async sendDM(recipientId: string, text: string): Promise<{ messageId: string }> {
    // Si el recipientId empieza con "comment:" usar comment_id (ventana de 7 días)
    const recipient = recipientId.startsWith('comment:')
      ? { comment_id: recipientId.slice(8) }
      : { id: recipientId }

    const res = await fetch(`${GRAPH}/${this.igUserId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient,
        message: { text },
        access_token: this.accessToken,
      }),
    })
    const data = await res.json() as any
    console.log('[sendDM] recipient:', JSON.stringify(recipient), '| response:', JSON.stringify(data))
    if (data.error) throw new Error(data.error.message)
    return { messageId: data.message_id }
  }

  async sendDMWithButton(recipientId: string, text: string, buttonLabel: string, runId: string): Promise<{ messageId: string }> {
    const recipient = recipientId.startsWith('comment:')
      ? { comment_id: recipientId.slice(8) }
      : { id: recipientId }

    const res = await fetch(`${GRAPH}/${this.igUserId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient,
        message: {
          text,
          quick_replies: [{ content_type: 'text', title: buttonLabel, payload: `RUN:${runId}` }],
        },
        access_token: this.accessToken,
      }),
    })
    const data = await res.json() as any
    if (data.error) throw new Error(data.error.message)
    return { messageId: data.message_id }
  }

  async replyToComment(commentId: string, text: string): Promise<void> {
    const res = await fetch(`${GRAPH}/${commentId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, access_token: this.accessToken }),
    })
    const data = await res.json() as any
    if (data.error) throw new Error(data.error.message)
  }
}
