import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const typeColors: Record<string, string> = {
  RIDE: 'bg-emerald-100 text-emerald-700',
  TRAINING: 'bg-emerald-100 text-emerald-700',
  CHORE: 'bg-amber-100 text-amber-700',
  FEEDING: 'bg-amber-100 text-amber-700',
  SHOW: 'bg-blue-100 text-blue-700',
  VET: 'bg-purple-100 text-purple-700',
  OTHER: 'bg-slate-100 text-slate-700',
}

export default async function DashboardPage() {
  const cookieStore = cookies()
  const token = cookieStore.get('stride_token')?.value
  const session = token ? verifyToken(token) : null
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      barns: {
        where: { approved: true },
        include: { barn: true },
      },
    },
  })

  if (!user || user.barns.length === 0) redirect('/login')

  const barn = user.barns[0].barn
  const today = new Date()
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)

  const scheduleItems = await prisma.scheduleItem.findMany({
    where: {
      barnId: barn.id,
      startTime: { gte: startOfDay, lt: endOfDay },
    },
    include: { horse: true },
    orderBy: { startTime: 'asc' },
  })

  const firstName = user.name.split(' ')[0]

  return (
    <div className="px-4 pt-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{getGreeting()}, {firstName}</h1>
        <p className="text-slate-500 text-sm mt-1">{barn.name}</p>
      </div>

      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Today&apos;s Schedule</h2>
      </div>

      {scheduleItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-slate-400 text-sm">No items scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {scheduleItems.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColors[item.type] || typeColors.OTHER}`}>
                      {item.type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                  </div>
                  <h3 className="font-medium text-slate-800">{item.title}</h3>
                  <div className="flex gap-3 mt-1">
                    {item.horse && (
                      <span className="text-xs text-slate-500">🐴 {item.horse.name}</span>
                    )}
                    {item.riderName && (
                      <span className="text-xs text-slate-500">👤 {item.riderName}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
