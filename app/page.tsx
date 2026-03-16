import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default function LandingPage() {
  const cookieStore = cookies()
  const token = cookieStore.get('stride_token')?.value

  if (token) {
    const session = verifyToken(token)
    if (session) redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Horse silhouette */}
        <div className="mb-8">
          <svg viewBox="0 0 120 100" className="w-32 h-28 mx-auto text-[#4a7c59] opacity-20" fill="currentColor">
            <path d="M95 15c-3-8-10-12-15-10-2 1-3 3-3 5 0 3 2 5 2 8s-3 6-8 8c-4 2-10 2-15 5-5 4-8 10-8 18v8c0 4-2 7-5 9l-3 2v12h10v-8l5-4c3-2 5-5 7-9h8c2 4 4 7 7 9l5 4v8h10V70l-3-2c-3-2-5-5-5-9v-8c0-5 2-9 5-12 4-4 8-6 10-10 2-5 1-10-4-14z" />
          </svg>
        </div>

        <h1 className="text-5xl font-bold text-[#4a7c59] mb-3">Stride</h1>
        <p className="text-slate-500 text-lg mb-10">Your barn. Connected.</p>

        <div className="space-y-3">
          <Link
            href="/register"
            className="block w-full bg-[#4a7c59] hover:bg-[#3d6649] text-white font-medium py-3.5 rounded-xl transition-colors text-center"
          >
            Join a barn
          </Link>
          <Link
            href="/login"
            className="block w-full bg-gray-50 hover:bg-gray-100 text-slate-700 font-medium py-3.5 rounded-xl transition-colors text-center border border-gray-200"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
