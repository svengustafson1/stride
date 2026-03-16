import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import BottomNav from './BottomNav'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies()
  const token = cookieStore.get('stride_token')?.value

  if (!token) redirect('/login')

  const session = verifyToken(token)
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      barns: {
        where: { approved: true },
        include: { barn: true },
      },
    },
  })

  if (!user) redirect('/login')

  const barnUser = user.barns[0]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-lg mx-auto">
        {children}
      </div>
      <BottomNav />
    </div>
  )
}
