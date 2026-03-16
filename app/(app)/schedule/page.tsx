'use client'

import { useState, useEffect, useCallback } from 'react'
import { AddScheduleModal } from '@/components/add-schedule-modal'

const typeColors: Record<string, string> = {
  RIDE: 'bg-emerald-100 text-emerald-700',
  TRAINING: 'bg-emerald-100 text-emerald-700',
  CHORE: 'bg-amber-100 text-amber-700',
  FEEDING: 'bg-amber-100 text-amber-700',
  SHOW: 'bg-blue-100 text-blue-700',
  VET: 'bg-purple-100 text-purple-700',
  OTHER: 'bg-slate-100 text-slate-700',
}

const filters = ['All', 'Rides', 'Shows', 'Barn'] as const
type Filter = typeof filters[number]
const filterMap: Record<Filter, string[]> = {
  All: [],
  Rides: ['RIDE', 'TRAINING'],
  Shows: ['SHOW'],
  Barn: ['CHORE', 'FEEDING', 'VET', 'OTHER'],
}

function getWeekDays(selected: Date) {
  const start = new Date(selected)
  start.setDate(start.getDate() - start.getDay())
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    return d
  })
}

interface ScheduleItem {
  id: string
  type: string
  title: string
  startTime: string
  riderName?: string
  horse?: { name: string } | null
}

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [filter, setFilter] = useState<Filter>('All')
  const [items, setItems] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)

  const weekDays = getWeekDays(selectedDate)
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const load = useCallback(() => {
    setLoading(true)
    const dateStr = selectedDate.toISOString().split('T')[0]
    fetch(`/api/schedule?date=${dateStr}`)
      .then(r => r.json())
      .then(data => setItems(Array.isArray(data) ? data : data.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [selectedDate])

  useEffect(() => { load() }, [load])

  const filtered = filter === 'All'
    ? items
    : items.filter(i => filterMap[filter].includes(i.type))

  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Schedule</h1>

      {/* Week strip */}
      <div className="flex gap-1 mb-4 overflow-x-auto">
        {weekDays.map((day) => {
          const isSelected = day.toDateString() === selectedDate.toDateString()
          const isToday = day.toDateString() === new Date().toDateString()
          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={`flex flex-col items-center py-2 px-3 rounded-xl min-w-[48px] transition-colors ${
                isSelected ? 'bg-[#4a7c59] text-white' : isToday ? 'bg-emerald-50 text-[#4a7c59]' : 'text-slate-500'
              }`}
            >
              <span className="text-[10px] font-medium">{dayNames[day.getDay()]}</span>
              <span className="text-lg font-semibold">{day.getDate()}</span>
            </button>
          )
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
              filter === f ? 'bg-[#4a7c59] text-white' : 'bg-gray-100 text-slate-500'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Items */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-slate-400 text-sm">No items for this day</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColors[item.type] || typeColors.OTHER}`}>
                  {item.type}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(item.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
              <h3 className="font-medium text-slate-800">{item.title}</h3>
              <div className="flex gap-3 mt-1">
                {item.horse && <span className="text-xs text-slate-500">🐴 {item.horse.name}</span>}
                {item.riderName && <span className="text-xs text-slate-500">👤 {item.riderName}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <AddScheduleModal onAdded={load} defaultDate={selectedDate.toISOString().slice(0,10)} />
    </div>
  )
}
