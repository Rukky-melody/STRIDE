'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faUserPlus, 
  faUser, 
  faGraduationCap, 
  faCalendar, 
  faPhone, 
  faEnvelope, 
  faCheckCircle, 
  faArrowRight, 
  faCopy, 
  faCheck, 
  faSpinner, 
  faSchool
} from '@fortawesome/free-solid-svg-icons'

const LEVEL_OPTIONS = [
  'Nursery 1', 'Nursery 2',
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JSS 1', 'JSS 2', 'JSS 3',
  'SSS 1', 'SSS 2', 'SSS 3'
]

export default function EnrollPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successCode, setSuccessCode] = useState('')
  const [copied, setCopied] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    gender: 'MALE',
    dateOfBirth: '',
    appliedLevel: 'JSS 1',
    guardianWhatsApp: '',
    guardianPhone: '',
    guardianEmail: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admissions/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()

      if (res.ok) {
        setSuccessCode(data.trackingCode)
      } else {
        setError(data.error || 'Application registration failed. Please try again.')
      }
    } catch {
      setError('An unexpected error occurred. Please check your internet connection.')
    }
    setLoading(false)
  }

  const handleCopyCode = () => {
    if (!successCode) return
    navigator.clipboard.writeText(successCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (successCode) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-slate-200 text-center animate-in zoom-in duration-300">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-100">
            <FontAwesomeIcon icon={faCheckCircle} className="w-8 h-8 text-emerald-600" />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Application Submitted</h2>
          <p className="text-slate-500 text-sm mt-1 mb-6 leading-relaxed">
            Your enrollment application for <strong className="text-slate-800 font-semibold">{formData.firstName} {formData.lastName}</strong> has been received by the school.
          </p>

          {/* Tracking Code Box */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 mb-6 text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Official Tracking Code</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-mono font-black text-indigo-700 tracking-widest">{successCode}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Copy tracking code"
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm active:scale-95"
              >
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} className={`w-4 h-4 ${copied ? 'text-emerald-600' : ''}`} />
              </button>
            </div>
            {copied && (
              <span className="text-xs text-emerald-600 font-semibold mt-2 block animate-in fade-in">
                ✓ Tracking code copied to clipboard!
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Save this tracking code. You can use it to track your admission approval status anytime.
          </p>

          <button
            onClick={() => router.push(`/status?code=${encodeURIComponent(successCode)}`)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
          >
            <span>Track Application Status</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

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
            Student Enrollment Application
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
            Official online registration form for new student admissions.
          </p>
        </div>

        {/* Main Application Form Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="bg-slate-900 p-6 sm:p-8 text-white flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md shadow-indigo-500/20">
                <FontAwesomeIcon icon={faUserPlus} className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">New Student Registration</h2>
                <p className="text-slate-400 text-xs mt-0.5">Please fill out all required fields (*)</p>
              </div>
            </div>
            <Link 
              href="/status"
              className="hidden sm:inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl transition-all font-medium border border-slate-700"
            >
              <span>Track Application</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                {error}
              </div>
            )}
            
            {/* Section 1: Student Information */}
            <div>
              <div className="flex items-center gap-2.5 pb-3 mb-6 border-b border-slate-100">
                <div className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <h3 className="font-bold text-slate-900 text-base">Student Information</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter first name"
                    value={formData.firstName} 
                    onChange={e => setFormData({ ...formData, firstName: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Last Name (Surname) <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter surname"
                    value={formData.lastName} 
                    onChange={e => setFormData({ ...formData, lastName: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Middle Name <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Enter middle name"
                    value={formData.middleName} 
                    onChange={e => setFormData({ ...formData, middleName: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="date" 
                    required 
                    value={formData.dateOfBirth} 
                    onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={formData.gender} 
                    onChange={e => setFormData({ ...formData, gender: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium text-slate-700 cursor-pointer"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Applying Class Level <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={formData.appliedLevel} 
                    onChange={e => setFormData({ ...formData, appliedLevel: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium text-slate-700 cursor-pointer"
                  >
                    {LEVEL_OPTIONS.map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Parent / Guardian Contact Details */}
            <div>
              <div className="flex items-center gap-2.5 pb-3 mb-6 border-b border-slate-100">
                <div className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <h3 className="font-bold text-slate-900 text-base">Parent / Guardian Contact Information</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Guardian WhatsApp Number <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="tel" 
                    placeholder="e.g. 08012345678" 
                    required 
                    value={formData.guardianWhatsApp} 
                    onChange={e => setFormData({ ...formData, guardianWhatsApp: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Alternate Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input 
                    type="tel" 
                    placeholder="e.g. 08098765432" 
                    value={formData.guardianPhone} 
                    onChange={e => setFormData({ ...formData, guardianPhone: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                    Guardian Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input 
                    type="email" 
                    placeholder="parent@example.com" 
                    value={formData.guardianEmail} 
                    onChange={e => setFormData({ ...formData, guardianEmail: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-900" 
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-xl shadow-sm transition-all duration-150 flex items-center justify-center gap-2.5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                    <span>Submitting Application...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Admission Application</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  )
}
