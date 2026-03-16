import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getSession(req)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const barnUser = await prisma.barnUser.findFirst({
    where: { userId: session.userId, approved: true },
    include: { barn: true },
  })
  if (!barnUser) return NextResponse.json({ error: 'No barn' }, { status: 400 })

  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date')

  let where: any = { barnId: barnUser.barn.id }
  if (date) {
    const start = new Date(date)
    start.setHours(0, 0, 0, 0)
    const end = new Date(date)
    end.setHours(23, 59, 59, 999)
    where.startTime = { gte: start, lte: end }
  }

  const items = await prisma.scheduleItem.findMany({
    where,
    include: { horse: { select: { name: true, nickname: true } } },
    orderBy: { startTime: 'asc' },
  })

  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getSession(req)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const barnUser = await prisma.barnUser.findFirst({
    where: { userId: session.userId, approved: true },
    include: { barn: true },
  })
  if (!barnUser) return NextResponse.json({ error: 'No barn' }, { status: 400 })

  const allowed = ['ADMIN', 'TRAINER', 'BARN_HAND']
  if (!allowed.includes(barnUser.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const item = await prisma.scheduleItem.create({
    data: {
      barnId: barnUser.barn.id,
      type: body.type,
      title: body.title,
      description: body.description || null,
      startTime: new Date(body.startTime),
      endTime: body.endTime ? new Date(body.endTime) : null,
      riderName: body.riderName || null,
      horseId: body.horseId || null,
    },
    include: { horse: { select: { name: true, nickname: true } } },
  })

  return NextResponse.json(item)
}
