import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signToken, createTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, barnName } = await request.json()

    if (!email || !password || !name || !barnName) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const slug = barnName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    })

    const barn = await prisma.barn.create({
      data: {
        name: barnName,
        slug: slug + '-' + user.id.slice(0, 6),
      },
    })

    await prisma.barnUser.create({
      data: {
        barnId: barn.id,
        userId: user.id,
        role: 'ADMIN',
        approved: true,
      },
    })

    const token = signToken(user.id)
    const cookie = createTokenCookie(token)
    const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } })
    response.cookies.set(cookie.name, cookie.value, cookie)
    return response
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
