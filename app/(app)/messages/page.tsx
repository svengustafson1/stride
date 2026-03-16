import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import MessageList from './MessageList'

export default async function MessagesPage() {
  const cookieStore = cookies()
  const token = cookieStore.get('stride_token')?.value
  const session = token ? verifyToken(token) : null
  if (!session) redirect('/login')

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { senderId: session.userId },
        { recipientId: session.userId },
      ],
    },
    include: {
      sender: { select: { id: true, name: true } },
      recipient: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Group into conversations
  const convos = new Map<string, { userId: string; name: string; lastMessage: string; time: Date; unread: boolean }>()

  for (const msg of messages) {
    const otherUser = msg.senderId === session.userId ? msg.recipient : msg.sender
    if (!convos.has(otherUser.id)) {
      convos.set(otherUser.id, {
        userId: otherUser.id,
        name: otherUser.name,
        lastMessage: msg.body,
        time: msg.createdAt,
        unread: msg.recipientId === session.userId && !msg.read,
      })
    }
  }

  const conversations = Array.from(convos.values())

  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Messages</h1>
      <MessageList conversations={conversations} />
    </div>
  )
}
