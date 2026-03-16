import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HorsesPage() {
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

  const barnUser = user.barns[0]
  const horses = await prisma.horse.findMany({
    where: { barnId: barnUser.barn.id },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Horses</h1>

      {horses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-4xl mb-3">🐴</p>
          <p className="text-slate-400 text-sm">No horses yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {horses.map((horse) => (
            <Link
              key={horse.id}
              href={`/horses/${horse.id}`}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                {horse.photoUrl ? (
                  <img src={horse.photoUrl} alt={horse.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">🐴</span>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-slate-800 text-sm">{horse.name}</h3>
                {horse.nickname && (
                  <p className="text-xs text-slate-400">&ldquo;{horse.nickname}&rdquo;</p>
                )}
                {horse.breed && (
                  <p className="text-xs text-slate-500 mt-0.5">{horse.breed}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
