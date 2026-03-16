import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

const PRIVATE_ROLES = ['ADMIN', 'TRAINER', 'BARN_HAND']

export default async function HorseDetailPage({ params }: { params: { id: string } }) {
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

  const horse = await prisma.horse.findUnique({
    where: { id: params.id },
    include: {
      vetChecks: { orderBy: { date: 'desc' }, take: 5 },
    },
  })

  if (!horse || horse.barnId !== barnUser.barn.id) notFound()

  const canSeePrivate = PRIVATE_ROLES.includes(barnUser.role)

  return (
    <div className="px-4 pt-6">
      <Link href="/horses" className="text-sm text-[#4a7c59] font-medium mb-4 inline-block">&larr; Back</Link>

      {/* Photo */}
      <div className="aspect-video bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl flex items-center justify-center mb-4 overflow-hidden">
        {horse.photoUrl ? (
          <img src={horse.photoUrl} alt={horse.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-7xl">🐴</span>
        )}
      </div>

      {/* Public info */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-slate-800">{horse.name}</h1>
          {horse.seniorCare && (
            <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2 py-0.5 rounded-full">Senior</span>
          )}
        </div>
        {horse.nickname && <p className="text-slate-500">&ldquo;{horse.nickname}&rdquo;</p>}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 mb-4">
        {horse.breed && <InfoRow label="Breed" value={horse.breed} />}
        {horse.color && <InfoRow label="Color" value={horse.color} />}
        {horse.gender && <InfoRow label="Gender" value={horse.gender} />}
        {horse.birthYear && <InfoRow label="Birth Year" value={String(horse.birthYear)} />}
        {horse.personality && <InfoRow label="Personality" value={horse.personality} />}
      </div>

      {/* Private info */}
      {canSeePrivate && (
        <>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Care Details</h2>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 mb-4">
            {horse.supplements && <InfoRow label="Supplements" value={horse.supplements} />}
            {horse.feedingNotes && <InfoRow label="Feeding Notes" value={horse.feedingNotes} />}
            {horse.rideFrequency && <InfoRow label="Ride Frequency" value={horse.rideFrequency} />}
            {horse.blanketNotes && <InfoRow label="Blanket Notes" value={horse.blanketNotes} />}
            {horse.privateNotes && <InfoRow label="Private Notes" value={horse.privateNotes} />}
            {!horse.supplements && !horse.feedingNotes && !horse.rideFrequency && !horse.blanketNotes && !horse.privateNotes && (
              <p className="text-sm text-slate-400">No care details added yet</p>
            )}
          </div>

          {horse.vetChecks.length > 0 && (
            <>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Vet Checks</h2>
              <div className="space-y-2 mb-4">
                {horse.vetChecks.map((vc) => (
                  <div key={vc.id} className="bg-white rounded-xl border border-gray-100 p-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-700">
                        {vc.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      {vc.nextDue && (
                        <span className="text-xs text-slate-400">
                          Next: {vc.nextDue.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                    {vc.notes && <p className="text-xs text-slate-500 mt-1">{vc.notes}</p>}
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start">
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm text-slate-700 text-right max-w-[60%]">{value}</span>
    </div>
  )
}
