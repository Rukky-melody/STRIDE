'use client'

import { useState, useEffect } from 'react'
import { UserPlus, Check, X, Loader2, Sparkles, UserCheck, Calendar, GraduationCap } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AdmissionsQueuePage() {
  const router = useRouter()
  const [pending, setPending] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [selectedClass, setSelectedClass] = useState<Record<string, string>>({})

  useEffect(() => {
    Promise.all([
      fetch('/api/admissions/queue').then(r => r.json()),
      fetch('/api/superadmin/classes').then(r => r.json())
    ]).then(([students, classArmsData]) => {
      setPending(Array.isArray(students) ? students : [])
      const classList = Array.isArray(classArmsData?.classes) ? classArmsData.classes : Array.isArray(classArmsData) ? classArmsData : []
      setClasses(classList)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleApprove = async (id: string) => {
    const classArmId = selectedClass[id]
    if (!classArmId) {
      alert('Please select a class arm before approving the student.')
      return
    }

    setProcessingId(id)
    try {
      const res = await fetch(`/api/admissions/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classArmId })
      })

      if (res.ok) {
        setPending(pending.filter(s => s.id !== id))
        router.refresh()
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to approve application')
      }
    } catch (e) {
      console.error(e)
    }
    setProcessingId(null)
  }

  const handleReject = async (id: string) => {
    if (!confirm('Are you sure you want to reject this admission application?')) return
    setProcessingId(id)
    try {
      const res = await fetch(`/api/admissions/${id}/reject`, { method: 'POST' })
      if (res.ok) {
        setPending(pending.filter(s => s.id !== id))
      }
    } catch (e) {
      console.error(e)
    }
    setProcessingId(null)
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200/70 rounded-xl w-64" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 bg-slate-200/60 rounded-2xl border border-slate-200/60" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            Admissions Queue
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              {pending.length} Pending
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Review online student registrations, assign official class arms, and approve enrollment.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pending.length === 0 ? (
          <div className="col-span-full py-16 px-6 text-center bg-white border border-slate-200/80 rounded-2xl shadow-sm">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Admissions Queue Clear</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mt-1">
              There are currently no pending student applications requiring admin approval.
            </p>
          </div>
        ) : (
          pending.map(student => (
            <div 
              key={student.id} 
              className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-4 items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-900 text-base truncate leading-tight">
                      {student.firstName} {student.middleName ? `${student.middleName} ` : ''}{student.lastName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Level: <strong className="text-slate-700 font-semibold">{student.appliedLevel}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>DOB: {new Date(student.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 mb-5 pt-3 border-t border-slate-100">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Assign Class Arm <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full text-sm border-slate-200 rounded-xl bg-slate-50 py-2.5 px-3 border outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    value={selectedClass[student.id] || ''}
                    onChange={(e) => setSelectedClass({ ...selectedClass, [student.id]: e.target.value })}
                  >
                    <option value="">-- Select Class Arm --</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => handleApprove(student.id)}
                  disabled={processingId === student.id}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/20 disabled:opacity-50"
                >
                  {processingId === student.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Approve Enrollment
                </button>

                <button
                  onClick={() => handleReject(student.id)}
                  disabled={processingId === student.id}
                  title="Reject Application"
                  className="p-2.5 border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-500 rounded-xl transition-all duration-150 disabled:opacity-50 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
