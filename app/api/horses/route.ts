import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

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
  const horse = await prisma.horse.create({
    data: {
      barnId: barnUser.barn.id,
      name: body.name,
      nickname: body.nickname || null,
      breed: body.breed || null,
      color: body.color || null,
      gender: body.gender || null,
      birthYear: body.birthYear ? parseInt(body.birthYear) : null,
      personality: body.personality || null,
      supplements: body.supplements || null,
      feedingNotes: body.feedingNotes || null,
      rideFrequency: body.rideFrequency || null,
      blanketNotes: body.blanketNotes || null,
      privateNotes: body.privateNotes || null,
      seniorCare: body.seniorCare || false,
    },
  })

  return NextResponse.json(horse)
}
