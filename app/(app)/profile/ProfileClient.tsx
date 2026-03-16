'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  user: {
    id: string
    name: string
    email: string
    bio: string | null
    accentColor: string | null
    instagram: string | null
    avatarUrl: string | null
  }
  barnName: string
  role: string
  photos: { id: string; url: string; caption: string | null }[]
  videos: { id: string; url: string; caption: string | null }[]
}

export default function ProfileClient({ user, barnName, role, photos, videos }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState(user.bio || '')
  const [instagram, setInstagram] = useState(user.instagram || '')
  const [saving, setSaving] = useState(false)

  const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  async function handleSave() {
    setSaving(true)
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, instagram }),
      })
      setEditing(false)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  return (
    <div>
      {/* Avatar + name */}
      <div className="flex flex-col items-center mb-6">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3"
          style={{ backgroundColor: user.accentColor || '#4a7c59' }}
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <h1 className="text-xl font-bold text-slate-800">{user.name}</h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs bg-emerald-100 text-[#4a7c59] font-medium px-2 py-0.5 rounded-full">{role}</span>
          <span className="text-sm text-slate-500">{barnName}</span>
        </div>
        {user.accentColor && (
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: user.accentColor }} />
            <span className="text-xs text-slate-400">Accent color</span>
          </div>
        )}
      </div>

      {/* Bio */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4a7c59]"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Instagram</label>
              <input
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4a7c59]"
                placeholder="@username"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-[#4a7c59] text-white text-sm font-medium py-2 rounded-xl disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-gray-100 text-slate-600 text-sm font-medium py-2 rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">About</h2>
              <button onClick={() => setEditing(true)} className="text-xs text-[#4a7c59] font-medium">Edit</button>
            </div>
            <p className="text-sm text-slate-700">{user.bio || 'No bio yet'}</p>
            {user.instagram && (
              <p className="text-xs text-slate-400 mt-2">@{user.instagram.replace('@', '')}</p>
            )}
          </>
        )}
      </div>

      {/* Photos */}
      {photos.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Favorite Photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo) => (
              <div key={photo.id} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                <img src={photo.url} alt={photo.caption || ''} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {videos.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Favorite Videos</h2>
          <div className="space-y-2">
            {videos.map((video) => (
              <div key={video.id} className="bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">▶</div>
                <span className="text-sm text-slate-700 truncate">{video.caption || video.url}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full text-center text-sm text-red-500 font-medium py-3 mt-4"
      >
        Sign out
      </button>
    </div>
  )
}
