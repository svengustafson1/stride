import { NextResponse } from 'next/server'
import { clearTokenCookie } from '@/lib/auth'

export async function POST() {
  const cookie = clearTokenCookie()
  const response = NextResponse.json({ success: true })
  response.cookies.set(cookie.name, cookie.value, cookie)
  return response
}
