"use client"
import { useState } from "react"

export function AddHorseModal({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    name: "", nickname: "", breed: "", color: "", gender: "Gelding",
    birthYear: "", personality: "", supplements: "", feedingNotes: "",
    rideFrequency: "", blanketNotes: "", privateNotes: "", seniorCare: false,
  })

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      const res = await fetch("/api/horses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error(await res.text())
      setOpen(false)
      setForm({ name:"",nickname:"",breed:"",color:"",gender:"Gelding",birthYear:"",personality:"",supplements:"",feedingNotes:"",rideFrequency:"",blanketNotes:"",privateNotes:"",seniorCare:false })
      onAdded()
    } catch (e: any) {
      setError(e.message || "Failed to add horse")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-[#4a7c59] text-white text-2xl shadow-lg flex items-center justify-center z-30 hover:bg-[#3d6849] transition-colors">
        +
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-end">
          <div className="bg-white w-full rounded-t-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">Add Horse</h2>
              <button onClick={() => setOpen(false)} className="text-slate-400 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Name *</label>
                  <input required value={form.name} onChange={e => set("name", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Air Brush Z" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Nickname</label>
                  <input value={form.nickname} onChange={e => set("nickname", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Zee" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Breed</label>
                  <input value={form.breed} onChange={e => set("breed", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Zangersheide" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Gender</label>
                  <select value={form.gender} onChange={e => set("gender", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                    <option>Gelding</option><option>Mare</option><option>Stallion</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Color</label>
                  <input value={form.color} onChange={e => set("color", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Bay" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Birth Year</label>
                  <input type="number" value={form.birthYear} onChange={e => set("birthYear", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="2018" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium">Personality</label>
                <input value={form.personality} onChange={e => set("personality", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Spicy but loves treats 🐴" />
              </div>
              <div className="border-t pt-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Care Details (admin/trainer only)</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Supplements</label>
                    <textarea value={form.supplements} onChange={e => set("supplements", e.target.value)} rows={2} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="SmartPak, Joint supplement..." />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Feeding Notes</label>
                    <input value={form.feedingNotes} onChange={e => set("feedingNotes", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="2x hay AM/PM, no grain" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Ride Frequency</label>
                    <input value={form.rideFrequency} onChange={e => set("rideFrequency", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="5x per week" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Blanket Notes</label>
                    <input value={form.blanketNotes} onChange={e => set("blanketNotes", e.target.value)} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Medium below 40°F, heavy below 20°F" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium">Private Notes</label>
                    <textarea value={form.privateNotes} onChange={e => set("privateNotes", e.target.value)} rows={2} className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" placeholder="Any other notes..." />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.seniorCare} onChange={e => set("seniorCare", e.target.checked)} className="rounded" />
                    <span className="text-sm text-slate-600">Senior care horse</span>
                  </label>
                </div>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-[#4a7c59] text-white rounded-xl py-3 font-semibold disabled:opacity-50">
                {loading ? "Adding..." : "Add Horse 🐴"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
