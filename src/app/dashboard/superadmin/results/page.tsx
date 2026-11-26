'use client'

import { useState, useEffect } from 'react'
import { Loader2, Lock, Unlock, CheckCircle2, AlertTriangle, Globe } from 'lucide-react'

type ClassData = {
  id: string
  name: string
  level: string
  formTeacher: { id: string; name: string } | null
  broadsheetStatus: 'DRAFT' | 'LOCKED' | 'RELEASED'
}

type ConfirmModalState = {
  isOpen: boolean
  classId: string
  className: string
  action: 'LOCK' | 'UNLOCK' | 'RELEASE'
  title: string
  message: string
}

export default function ResultsPage() {
  const [classes, setClasses] = useState<ClassData[]>([])
  const [term, setTerm] = useState('1st')
  const [sessionYear, setSessionYear] = useState('2025/2026')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [localStatus, setLocalStatus] = useState<Record<string, ClassData['broadsheetStatus']>>({})

  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    classId: '',
    className: '',
    action: 'LOCK',
    title: '',
    message: ''
  })

  useEffect(() => {
    fetch('/api/superadmin/classes')
      .then(res => res.json())
      .then(data => {
        const classList = data.classes || []
        setClasses(classList)
        setTerm(data.term || '1st')
        setSessionYear(data.sessionYear || '2025/2026')
        const map: Record<string, ClassData['broadsheetStatus']> = {}
        classList.forEach((c: ClassData) => { map[c.id] = c.broadsheetStatus })
        setLocalStatus(map)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const getStatus = (classId: string): ClassData['broadsheetStatus'] =>
    localStatus[classId] ?? 'DRAFT'

  const requestAction = (c: ClassData, action: 'LOCK' | 'UNLOCK' | 'RELEASE') => {
    if (action === 'LOCK') {
      setConfirmModal({
        isOpen: true,
        classId: c.id,
        className: c.name,
        action: 'LOCK',
        title: 'Lock Class Results?',
        message: `Are you sure you want to LOCK results for ${c.name}? Teachers will no longer be able to enter or modify scores.`
      })
    } else if (action === 'UNLOCK') {
      setConfirmModal({
        isOpen: true,
        classId: c.id,
        className: c.name,
        action: 'UNLOCK',
        title: 'Unlock Class Results?',
        message: `Do you want to UNLOCK results for ${c.name} for teachers to fill in broadsheet?`
      })
    } else if (action === 'RELEASE') {
      setConfirmModal({
        isOpen: true,
        classId: c.id,
        className: c.name,
        action: 'RELEASE',
        title: 'Release Class Results?',
        message: `Are you sure you want to RELEASE results for all students in ${c.name}? Students and parents will now be able to view their full report cards on their portal.`
      })
    }
  }

  const executeAction = async () => {
    const { classId, action } = confirmModal
    setConfirmModal({ ...confirmModal, isOpen: false })
    setProcessing(`${classId}-${action}`)

    try {
      const res = await fetch('/api/scores/broadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classArmId: classId,
          term,
          sessionYear,
          action: action === 'UNLOCK' ? 'COMPILE' : action
        })
      })

      const data = await res.json()
      if (res.ok) {
        setLocalStatus(prev => ({
          ...prev,
          [classId]: action === 'LOCK' ? 'LOCKED' : action === 'RELEASE' ? 'RELEASED' : 'DRAFT'
        }))
      } else {
        alert(data.error || 'Failed to update result status')
      }
    } catch {
      alert('An error occurred while updating status. Please try again.')
    }
    setProcessing(null)
  }

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm">Loading academic results management...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-150">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-slate-700 bg-slate-100">
              {confirmModal.action === 'LOCK' && <Lock className="w-6 h-6 text-red-600" />}
              {confirmModal.action === 'UNLOCK' && <Unlock className="w-6 h-6 text-emerald-600" />}
              {confirmModal.action === 'RELEASE' && <Globe className="w-6 h-6 text-blue-600" />}
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">{confirmModal.title}</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">{confirmModal.message}</p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={executeAction}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all shadow-md ${
                  confirmModal.action === 'LOCK'
                    ? 'bg-red-600 hover:bg-red-700 shadow-red-500/20'
                    : confirmModal.action === 'UNLOCK'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
                }`}
              >
                Confirm {confirmModal.action === 'LOCK' ? 'Lock' : confirmModal.action === 'UNLOCK' ? 'Unlock' : 'Release'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Academic Results Master</h2>
          <p className="text-slate-500 mt-1">
            Control result access by class arm. Lock results to freeze teacher editing, or unlock for teachers to fill broadsheets.
          </p>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">
            {term} Term · {sessionYear} Academic Session
          </h3>
          <span className="text-xs font-medium text-slate-500 bg-slate-200/60 px-3 py-1 rounded-full">
            {classes.length} Class Arms
          </span>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Class Arm</th>
              <th className="px-6 py-4">Form Teacher</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classes.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
                  No classes found. Please create class arms first.
                </td>
              </tr>
            ) : (
              classes.map((c) => {
                const status = getStatus(c.id)
                const isLocked = status === 'LOCKED'
                const isReleased = status === 'RELEASED'
                const isDraft = status === 'DRAFT'

                return (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{c.name}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {c.formTeacher?.name ?? <span className="text-slate-400 italic">Unassigned</span>}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      {isDraft && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                          Unlocked (Teachers Can Edit)
                        </span>
                      )}

                      {isLocked && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          <Lock className="w-3.5 h-3.5 text-red-600" />
                          Locked (Score Entry Frozen)
                        </span>
                      )}

                      {isReleased && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                          Released (Live on Student Portal)
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {isDraft && (
                          <button
                            onClick={() => requestAction(c, 'LOCK')}
                            disabled={!!processing}
                            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-sm"
                          >
                            {processing === `${c.id}-LOCK` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            Lock Scores
                          </button>
                        )}

                        {isLocked && (
                          <>
                            <button
                              onClick={() => requestAction(c, 'UNLOCK')}
                              disabled={!!processing}
                              className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-sm"
                            >
                              {processing === `${c.id}-UNLOCK` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5" />
                              )}
                              Unlock for Teachers
                            </button>

                            <button
                              onClick={() => requestAction(c, 'RELEASE')}
                              disabled={!!processing}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-blue-500/20 transition-all"
                            >
                              {processing === `${c.id}-RELEASE` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Globe className="w-3.5 h-3.5" />
                              )}
                              Release Class Results
                            </button>
                          </>
                        )}

                        {isReleased && (
                          <button
                            onClick={() => requestAction(c, 'UNLOCK')}
                            disabled={!!processing}
                            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium flex items-center gap-1 transition-all"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            Re-open (Unlock)
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Helper Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm space-y-2">
        <h4 className="font-semibold text-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Result Status Lifecycle Guide
        </h4>
        <div className="grid sm:grid-cols-3 gap-4 pt-1">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
            <span className="font-bold text-emerald-700 block mb-1">🟢 Unlocked (Open for Entry)</span>
            <p className="text-slate-500 text-xs leading-relaxed">
              Teachers can freely enter and update scores on their score entry sheet.
            </p>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
            <span className="font-bold text-red-700 block mb-1">🔴 Locked (Frozen)</span>
            <p className="text-slate-500 text-xs leading-relaxed">
              Score entry is completely frozen for teachers so admins can review broadsheets.
            </p>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80">
            <span className="font-bold text-blue-700 block mb-1">🔵 Released (Live)</span>
            <p className="text-slate-500 text-xs leading-relaxed">
              Results are published for the entire class arm so students & parents can view report cards.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
