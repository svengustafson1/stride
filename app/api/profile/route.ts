import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  const session = getSession(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { bio, instagram, accentColor } = await request.json()

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: {
      ...(bio !== undefined && { bio }),
      ...(instagram !== undefined && { instagram }),
      ...(accentColor !== undefined && { accentColor }),
    },
    select: { id: true, name: true, bio: true, instagram: true, accentColor: true },
  })

  return NextResponse.json({ user })
}
