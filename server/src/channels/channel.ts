export interface Channel {
  sendDM(recipientId: string, text: string): Promise<{ messageId: string }>
  replyToComment(commentId: string, text: string): Promise<void>
}
