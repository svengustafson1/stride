import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getSession(req)
  if (!session) return NextResponse.json([], { status: 401 })

  const barnUser = await prisma.barnUser.findFirst({
    where: { userId: session.userId, approved: true },
    include: { barn: true },
  })
  if (!barnUser) return NextResponse.json([])

  const horses = await prisma.horse.findMany({
    where: { barnId: barnUser.barn.id },
    select: { id: true, name: true, nickname: true },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(horses)
}
