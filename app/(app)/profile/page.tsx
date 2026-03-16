import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import ProfileClient from './ProfileClient'

export default async function ProfilePage() {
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
      favoritePhotos: { take: 3, orderBy: { createdAt: 'desc' } },
      favoriteVideos: { take: 3, orderBy: { createdAt: 'desc' } },
    },
  })

  if (!user) redirect('/login')

  const barn = user.barns[0]

  return (
    <div className="px-4 pt-6">
      <ProfileClient
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          bio: user.bio,
          accentColor: user.accentColor,
          instagram: user.instagram,
          avatarUrl: user.avatarUrl,
        }}
        barnName={barn?.barn.name || ''}
        role={barn?.role || ''}
        photos={user.favoritePhotos.map(p => ({ id: p.id, url: p.url, caption: p.caption }))}
        videos={user.favoriteVideos.map(v => ({ id: v.id, url: v.url, caption: v.caption }))}
      />
    </div>
  )
}
