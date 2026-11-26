'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faGraduationCap, 
  faEnvelope, 
  faLock, 
  faTriangleExclamation, 
  faArrowRight, 
  faSpinner, 
  faEye, 
  faEyeSlash 
} from '@fortawesome/free-solid-svg-icons'

export default function LoginPage() {
  const router = useRouter()
  const [role, setRole] = useState<'TEACHER' | 'SUPERADMIN'>('TEACHER')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Login failed')
      }

      if (role === 'SUPERADMIN') {
        router.push('/dashboard/superadmin/admissions')
      } else {
        router.push('/dashboard/teacher/my-class')
      }
      
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md p-6">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/60 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
          
          {/* Header */}
          <div className="bg-white p-8 text-center border-b border-slate-100">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/25">
              <FontAwesomeIcon icon={faGraduationCap} className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Christar Crowns</h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">Staff & Admin Portal</p>
          </div>

          {/* Form Area */}
          <div className="p-8 space-y-6">
            
            {/* Role Toggle */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => setRole('TEACHER')}
                className={`py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                  role === 'TEACHER' 
                    ? 'bg-white text-blue-700 shadow-md shadow-slate-200/50' 
                    : 'text-slate-500 hover:text-slate-700 font-semibold'
                }`}
              >
                Form Teacher
              </button>
              <button
                type="button"
                onClick={() => setRole('SUPERADMIN')}
                className={`py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                  role === 'SUPERADMIN' 
                    ? 'bg-white text-blue-700 shadow-md shadow-slate-200/50' 
                    : 'text-slate-500 hover:text-slate-700 font-semibold'
                }`}
              >
                Superadmin
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-red-700 text-sm animate-in slide-in-from-top-2">
                  <FontAwesomeIcon icon={faTriangleExclamation} className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  <p className="font-medium text-xs leading-relaxed">{error}</p>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200/90 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 focus:bg-white outline-none transition-all"
                    placeholder="name@christarcrowns.edu.ng"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <FontAwesomeIcon icon={faLock} className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 text-sm border border-slate-200/90 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 focus:bg-white outline-none transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2.5 group disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <FontAwesomeIcon icon={faSpinner} className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Sign In to Dashboard
                      <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <p className="text-center text-slate-400 text-xs mt-6">
          &copy; {new Date().getFullYear()} Christar Crowns School. All rights reserved.
        </p>
      </div>
    </div>
  )
}
