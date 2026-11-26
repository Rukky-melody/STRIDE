'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faMagnifyingGlass, 
  faCheckCircle, 
  faClock, 
  faXmarkCircle, 
  faSpinner, 
  faGraduationCap, 
  faSchool,
  faIdCard,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons'

function StatusChecker() {
  const searchParams = useSearchParams()
  const initialCode = searchParams.get('code') || ''

  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const fetchStatus = async (searchCode: string) => {
    if (!searchCode) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch(`/api/admissions/status?code=${encodeURIComponent(searchCode.trim())}`)
      const data = await res.json()

      if (res.ok) {
        setResult(data)
      } else {
        setError(data.error || 'No application record found for this tracking code.')
      }
    } catch {
      setError('An error occurred while fetching status. Please try again.')
    }
    setLoading(false)
  }

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode)
      fetchStatus(initialCode)
    }
  }, [initialCode])

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault()
    fetchStatus(code)
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      {/* Form Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/80">
        <form onSubmit={handleCheck} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 block">
              Application Tracking Code
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                placeholder="e.g. REG-ABCD"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white font-mono text-lg font-bold uppercase tracking-widest text-slate-900 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
          >
            {loading ? (
              <FontAwesomeIcon icon={faSpinner} className="w-5 h-5 animate-spin" />
            ) : (
              <span>Check Admission Status</span>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-center text-sm font-medium animate-in slide-in-from-top-2">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 md:p-8 space-y-6 animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FontAwesomeIcon icon={faIdCard} className="w-4 h-4 text-indigo-600" />
              Application Record
            </h3>
            <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-lg">
              {result.trackingCode || code}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Applicant</span>
              <span className="font-bold text-slate-900 text-base">{result.firstName} {result.lastName}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-t border-slate-100">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Applied Class</span>
              <span className="font-bold text-slate-800">{result.appliedLevel}</span>
            </div>
          </div>

          {/* Status Result Badge */}
          <div className={`p-5 rounded-2xl border flex items-start gap-4 ${
            result.status === 'PENDING' ? 'bg-amber-50 border-amber-200 text-amber-900' : ''
          } ${
            result.status === 'ACTIVE' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : ''
          } ${
            result.status === 'ARCHIVED' ? 'bg-red-50 border-red-200 text-red-900' : ''
          }`}>
            {result.status === 'PENDING' && (
              <>
                <FontAwesomeIcon icon={faClock} className="w-6 h-6 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-amber-900 text-base">Under Admin Review</h4>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    Your application has been received and is currently under review by the school administration. Please check back shortly.
                  </p>
                </div>
              </>
            )}

            {result.status === 'ACTIVE' && (
              <>
                <FontAwesomeIcon icon={faCheckCircle} className="w-6 h-6 shrink-0 text-emerald-600 mt-0.5" />
                <div className="w-full">
                  <h4 className="font-extrabold text-emerald-900 text-base">Admission Offered! 🎉</h4>
                  <p className="text-xs text-emerald-800 mt-1 leading-relaxed mb-4">
                    Congratulations! Your application has been approved and official admission has been granted.
                  </p>
                  <div className="bg-white p-4 rounded-xl border border-emerald-200/80 shadow-sm space-y-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-emerald-800 font-extrabold">Official Admission Number</p>
                      <p className="font-mono text-2xl font-black text-emerald-700 tracking-wider mt-0.5">{result.admissionNumber}</p>
                    </div>
                    {result.classArm && (
                      <div className="pt-2 border-t border-emerald-100 flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <FontAwesomeIcon icon={faGraduationCap} className="w-4 h-4 text-emerald-600" />
                        <span>Assigned Class: {result.classArm}</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {result.status === 'ARCHIVED' && (
              <>
                <FontAwesomeIcon icon={faXmarkCircle} className="w-6 h-6 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-red-900 text-base">Application Unsuccessful</h4>
                  <p className="text-xs text-red-800 mt-1 leading-relaxed">
                    We regret to inform you that we are unable to offer admission for this academic session.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function StatusPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 text-xs font-semibold shadow-sm mb-2">
            <FontAwesomeIcon icon={faSchool} className="w-3.5 h-3.5 text-indigo-600" />
            Christar Crowns School
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Check Admission Status
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
            Enter your official registration tracking code to view your admission status.
          </p>
        </div>

        <Suspense fallback={
          <div className="p-12 text-center text-slate-400">
            <FontAwesomeIcon icon={faSpinner} className="w-8 h-8 animate-spin mx-auto mb-2" />
            <p className="text-sm">Loading status checker...</p>
          </div>
        }>
          <StatusChecker />
        </Suspense>

        <div className="text-center pt-4">
          <Link
            href="/enroll"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3 h-3" />
            <span>Back to Enrollment Application</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
