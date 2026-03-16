import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const session = getSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const dateParam = request.nextUrl.searchParams.get('date')
  const date = dateParam ? new Date(dateParam) : new Date()
  const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { barns: { where: { approved: true } } },
  })

  if (!user || user.barns.length === 0) {
    return NextResponse.json({ items: [] })
  }

  const items = await prisma.scheduleItem.findMany({
    where: {
      barnId: user.barns[0].barnId,
      startTime: { gte: startOfDay, lt: endOfDay },
    },
    include: { horse: { select: { name: true } } },
    orderBy: { startTime: 'asc' },
  })

  return NextResponse.json({ items })
}
