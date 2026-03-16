"use client"
import { useState, useEffect } from "react"

interface Horse { id: string; name: string; nickname: string | null }

export function AddScheduleModal({ onAdded, defaultDate }: { onAdded: () => void; defaultDate?: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [horses, setHorses] = useState<Horse[]>([])
  const today = defaultDate || new Date().toISOString().slice(0, 10)
  const [form, setForm] = useState({
    type: "RIDE", title: "", description: "", riderName: "",
    horseId: "", date: today, startTime: "08:00", endTime: "",
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    if (open) {
      fetch("/api/horses/list").then(r => r.json()).then(setHorses).catch(() => {})
    }
  }, [open])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      const startTime = new Date(`${form.date}T${form.startTime}`)
      const endTime = form.endTime ? new Date(`${form.date}T${form.endTime}`) : null
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, startTime: startTime.toISOString(), endTime: endTime?.toISOString() }),
      })
      if (!res.ok) throw new Error(await res.text())
      setOpen(false)
      onAdded()
    } catch (e: any) {
      setError(e.message || "Failed to add")
    } finally {
      setLoading(false)
    }
  }

  const typeOptions = [
    { value: "RIDE", label: "🐴 Ride" },
    { value: "TRAINING", label: "🏆 Training" },
    { value: "SHOW", label: "🎀 Show" },
    { value: "CHORE", label: "🧹 Chore" },
    { value: "FEEDING", label: "🌾 Feeding" },
    { value: "VET", label: "💊 Vet" },
    { value: "OTHER", label: "📋 Other" },
  ]

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-[#4a7c59] text-white text-2xl shadow-lg flex items-center justify-center z-30 hover:bg-[#3d6849] transition-colors">
        +
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end">
          <div className="bg-white w-full rounded-t-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">Add to Schedule</h2>
              <button onClick={() => setOpen(false)} className="text-slate-400 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-500 font-medium">Type</label>
                <div className="mt-1 grid grid-cols-4 gap-2">
                  {typeOptions.map(t => (
                    <button key={t.value} type="button" onClick={() => set("type", t.value)}
                      className={`py-2 px-1 rounded-lg text-xs font-medium text-center transition-colors ${form.type === t.value ? "bg-[#4a7c59] text-white" : "bg-slate-100 text-slate-600"}`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium">Title *</label>
                <input required value={form.title} onChange={e => set("title", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="e.g. Morning ride" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Date *</label>
                  <input required type="date" value={form.date} onChange={e => set("date", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Start Time *</label>
                  <input required type="time" value={form.startTime} onChange={e => set("startTime", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">End Time</label>
                  <input type="time" value={form.endTime} onChange={e => set("endTime", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Rider Name</label>
                  <input value={form.riderName} onChange={e => set("riderName", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Harriet" />
                </div>
              </div>
              {horses.length > 0 && (
                <div>
                  <label className="text-xs text-slate-500 font-medium">Horse</label>
                  <select value={form.horseId} onChange={e => set("horseId", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                    <option value="">No specific horse</option>
                    {horses.map(h => <option key={h.id} value={h.id}>{h.nickname || h.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs text-slate-500 font-medium">Notes</label>
                <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Any extra details..." />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-[#4a7c59] text-white rounded-xl py-3 font-semibold disabled:opacity-50">
                {loading ? "Adding..." : "Add to Schedule"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
