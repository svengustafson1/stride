'use client'

interface Conversation {
  userId: string
  name: string
  lastMessage: string
  time: Date | string
  unread: boolean
}

export default function MessageList({ conversations }: { conversations: Conversation[] }) {
  if (conversations.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
        <p className="text-2xl mb-2">💬</p>
        <p className="text-slate-400 text-sm">No messages yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {conversations.map((convo) => (
        <div
          key={convo.userId}
          className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow"
        >
          <div className="w-10 h-10 rounded-full bg-[#4a7c59] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {convo.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
              <h3 className={`text-sm ${convo.unread ? 'font-bold text-slate-800' : 'font-medium text-slate-700'}`}>
                {convo.name}
              </h3>
              <span className="text-[10px] text-slate-400">
                {new Date(convo.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
            <p className={`text-xs truncate ${convo.unread ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
              {convo.lastMessage}
            </p>
          </div>
          {convo.unread && (
            <div className="w-2.5 h-2.5 rounded-full bg-[#4a7c59] flex-shrink-0" />
          )}
        </div>
      ))}
    </div>
  )
}
