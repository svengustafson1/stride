'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { AddHorseModal } from '@/components/add-horse-modal'

interface Horse {
  id: string; name: string; nickname: string | null
  breed: string | null; photoUrl: string | null
}

export default function HorsesPage() {
  const [horses, setHorses] = useState<Horse[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/horses/list')
    if (res.ok) {
      const data = await res.json()
      setHorses(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <div className="px-4 pt-6 pb-28">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Horses</h1>
      {loading ? (
        <div className="flex justify-center pt-16"><div className="w-8 h-8 border-2 border-[#4a7c59] border-t-transparent rounded-full animate-spin" /></div>
      ) : horses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-5xl mb-3">🐴</p>
          <p className="text-slate-500 font-medium mb-1">No horses yet</p>
          <p className="text-slate-400 text-sm">Tap + to add your first horse</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {horses.map(horse => (
            <Link key={horse.id} href={`/horses/${horse.id}`}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="aspect-square bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                {horse.photoUrl
                  ? <img src={horse.photoUrl} alt={horse.name} className="w-full h-full object-cover" />
                  : <span className="text-5xl">🐴</span>}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-slate-800 text-sm">{horse.name}</h3>
                {horse.nickname && <p className="text-xs text-slate-400">"{horse.nickname}"</p>}
                {horse.breed && <p className="text-xs text-slate-500 mt-0.5">{horse.breed}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
      <AddHorseModal onAdded={load} />
    </div>
  )
}
